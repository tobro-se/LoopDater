import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { GET } from "@/app/api/builds/route";
import { NextRequest } from "next/server";

vi.mock("@/lib/github", () => ({
  getBuildSummary: vi.fn(),
}));

import { getBuildSummary } from "@/lib/github";

const mockGetBuildSummary = vi.mocked(getBuildSummary);

const members = [
  { id: "lisen", name: "Lisen" },
  { id: "loke", name: "Loke" },
];

const sampleRun = {
  id: 1,
  status: "completed",
  conclusion: "success",
  created_at: "2025-01-10T10:00:00Z",
  html_url: "https://github.com/org/repo/actions/runs/1",
};

function makeRequest(url = "http://localhost/api/builds"): NextRequest {
  return new NextRequest(url);
}

beforeEach(() => {
  vi.stubEnv("GITHUB_ORG", "test-org");
  vi.stubEnv("LOOP_REPO", "LoopWorkspace");
  vi.stubEnv("LOOP_WORKFLOW_FILE", "build_loop.yml");
  vi.stubEnv("LOOP_MEMBERS", JSON.stringify(members));
});

afterEach(() => {
  vi.unstubAllEnvs();
  mockGetBuildSummary.mockReset();
});

describe("GET /api/builds", () => {
  it("returns { config, run, latest } on success", async () => {
    mockGetBuildSummary.mockResolvedValue({ lastSuccess: sampleRun, latest: sampleRun });

    const res = await GET(makeRequest());
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.config).toMatchObject({ org: "test-org", repo: "LoopWorkspace" });
    expect(body.run).toEqual(sampleRun);
    expect(body.latest).toEqual(sampleRun);
  });

  it("returns null run and latest when there are no runs", async () => {
    mockGetBuildSummary.mockResolvedValue({ lastSuccess: null, latest: null });

    const res = await GET(makeRequest());
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.run).toBeNull();
    expect(body.latest).toBeNull();
  });

  it("returns 500 with error JSON when getConfig() throws (LOOP_REPO not set)", async () => {
    vi.stubEnv("LOOP_REPO", "");

    const res = await GET(makeRequest());
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toHaveProperty("error");
    expect(body.error).toContain("LOOP_REPO");
  });
});
