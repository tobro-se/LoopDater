import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { getLatestWorkflowRun, triggerWorkflow } from "@/lib/github";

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

describe("getLatestWorkflowRun()", () => {
  it("throws when GITHUB_PAT is not set", async () => {
    vi.stubEnv("GITHUB_PAT", "");
    await expect(getLatestWorkflowRun("org", "repo", "build.yml")).rejects.toThrow(
      "GITHUB_PAT environment variable is not set."
    );
  });

  it("returns null when workflow_runs is empty", async () => {
    mockFetch.mockResolvedValue(makeResponse({ workflow_runs: [] }));
    const result = await getLatestWorkflowRun("org", "repo", "build.yml");
    expect(result).toBeNull();
  });

  it("returns mapped WorkflowRun on success", async () => {
    const run = {
      id: 42,
      status: "completed",
      conclusion: "success",
      created_at: "2025-01-10T10:00:00Z",
      html_url: "https://github.com/org/repo/actions/runs/42",
    };
    mockFetch.mockResolvedValue(makeResponse({ workflow_runs: [run] }));
    const result = await getLatestWorkflowRun("org", "repo", "build.yml");
    expect(result).toEqual({
      id: 42,
      status: "completed",
      conclusion: "success",
      created_at: "2025-01-10T10:00:00Z",
      html_url: "https://github.com/org/repo/actions/runs/42",
    });
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValue(makeResponse("Unauthorized", false, 401));
    await expect(getLatestWorkflowRun("org", "repo", "build.yml")).rejects.toThrow(
      "GitHub API error 401 fetching runs for repo"
    );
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
