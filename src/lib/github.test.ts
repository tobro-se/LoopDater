import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { getBuildSummary, isFailedRun, triggerWorkflow } from "@/lib/github";

const mockFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch);
  vi.stubEnv("GITHUB_PAT", "test-pat");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  mockFetch.mockReset();
});

function makeResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(String(body)),
  };
}

const sampleRun = (over: Record<string, unknown> = {}) => ({
  id: 42,
  status: "completed",
  conclusion: "success",
  created_at: "2025-01-10T10:00:00Z",
  html_url: "https://github.com/org/repo/actions/runs/42",
  ...over,
});

describe("getBuildSummary()", () => {
  it("throws when GITHUB_PAT is not set", async () => {
    vi.stubEnv("GITHUB_PAT", "");
    await expect(getBuildSummary("org", "repo", "build.yml")).rejects.toThrow(
      "GITHUB_PAT environment variable is not set."
    );
  });

  it("returns nulls when there are no runs", async () => {
    mockFetch.mockResolvedValue(makeResponse({ workflow_runs: [] }));
    expect(await getBuildSummary("org", "repo", "build.yml")).toEqual({
      lastSuccess: null,
      latest: null,
    });
  });

  it("queries successful runs separately from recent runs", async () => {
    mockFetch.mockResolvedValue(makeResponse({ workflow_runs: [] }));
    await getBuildSummary("org", "repo", "build.yml");
    const urls = mockFetch.mock.calls.map((c) => c[0] as string);
    expect(urls.some((u) => u.includes("status=success&per_page=1"))).toBe(true);
    expect(urls.some((u) => u.endsWith("per_page=10"))).toBe(true);
  });

  it("skips cancelled and skipped runs when picking the latest run", async () => {
    const success = sampleRun({ id: 1 });
    mockFetch.mockImplementation(async (url: string) =>
      url.includes("status=success")
        ? makeResponse({ workflow_runs: [success] })
        : makeResponse({
            workflow_runs: [
              sampleRun({ id: 3, conclusion: "cancelled" }),
              sampleRun({ id: 2, conclusion: "skipped" }),
              success,
            ],
          })
    );
    const result = await getBuildSummary("org", "repo", "build.yml");
    expect(result.lastSuccess?.id).toBe(1);
    expect(result.latest?.id).toBe(1);
  });

  it("reports a failed run newer than the last success", async () => {
    const failed = sampleRun({ id: 5, conclusion: "failure" });
    const success = sampleRun({ id: 4 });
    mockFetch.mockImplementation(async (url: string) =>
      url.includes("status=success")
        ? makeResponse({ workflow_runs: [success] })
        : makeResponse({ workflow_runs: [failed, success] })
    );
    const result = await getBuildSummary("org", "repo", "build.yml");
    expect(result.lastSuccess?.id).toBe(4);
    expect(result.latest?.id).toBe(5);
    expect(isFailedRun(result.latest)).toBe(true);
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValue(makeResponse("Unauthorized", false, 401));
    await expect(getBuildSummary("org", "repo", "build.yml")).rejects.toThrow(
      "GitHub API error 401 fetching runs for repo"
    );
  });
});

describe("isFailedRun()", () => {
  it.each(["failure", "timed_out", "startup_failure"])("%s is failed", (c) => {
    expect(isFailedRun(sampleRun({ conclusion: c }))).toBe(true);
  });
  it.each(["success", "cancelled", "skipped"])("%s is not failed", (c) => {
    expect(isFailedRun(sampleRun({ conclusion: c }))).toBe(false);
  });
  it("null is not failed", () => {
    expect(isFailedRun(null)).toBe(false);
  });
});

describe("triggerWorkflow()", () => {
  it("calls dispatches endpoint with correct branch", async () => {
    mockFetch
      .mockResolvedValueOnce(makeResponse({ default_branch: "develop" }))
      .mockResolvedValueOnce(makeResponse({}, true, 204));

    await triggerWorkflow("my-org", "my-repo", "build.yml");

    expect(mockFetch).toHaveBeenCalledTimes(2);
    const [dispatchUrl, dispatchOpts] = mockFetch.mock.calls[1];
    expect(dispatchUrl).toContain("/dispatches");
    expect(JSON.parse(dispatchOpts.body as string)).toEqual({ ref: "develop" });
  });

  it("throws when dispatches endpoint returns non-ok", async () => {
    mockFetch
      .mockResolvedValueOnce(makeResponse({ default_branch: "main" }))
      .mockResolvedValueOnce(makeResponse("Forbidden", false, 403));

    await expect(triggerWorkflow("my-org", "my-repo", "build.yml")).rejects.toThrow(
      "GitHub API error 403 triggering workflow for my-repo"
    );
  });
});
