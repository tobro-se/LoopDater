import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { GET } from "@/app/api/builds/route";

vi.mock("@/lib/github", () => ({
  getLatestWorkflowRun: vi.fn(),
}));

import { getLatestWorkflowRun } from "@/lib/github";

const mockGetLatestWorkflowRun = vi.mocked(getLatestWorkflowRun);

const user1 = { id: "u1", name: "Alice", repo: "loop-alice", workflowFile: "build.yml", testflightEmail: "alice@example.com" };
const user2 = { id: "u2", name: "Bob", repo: "loop-bob", workflowFile: "build.yml", testflightEmail: "bob@example.com" };

const sampleRun = {
  id: 1,
  status: "completed",
  conclusion: "success",
  created_at: "2025-01-10T10:00:00Z",
  html_url: "https://github.com/org/repo/actions/runs/1",
};

beforeEach(() => {
  vi.stubEnv("GITHUB_ORG", "test-org");
});

afterEach(() => {
  vi.unstubAllEnvs();
  mockGetLatestWorkflowRun.mockReset();
});

describe("GET /api/builds", () => {
  it("returns array of { user, run } for each configured user", async () => {
    vi.stubEnv("LOOP_USERS", JSON.stringify([user1, user2]));
    mockGetLatestWorkflowRun.mockResolvedValue(sampleRun);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual([
      { user: user1, run: sampleRun },
      { user: user2, run: sampleRun },
    ]);
  });

  it("returns { user, run: null } when getLatestWorkflowRun throws for one user", async () => {
    vi.stubEnv("LOOP_USERS", JSON.stringify([user1, user2]));
    mockGetLatestWorkflowRun
      .mockResolvedValueOnce(sampleRun)
      .mockRejectedValueOnce(new Error("GitHub timeout"));

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body[0]).toEqual({ user: user1, run: sampleRun });
    expect(body[1]).toEqual({ user: user2, run: null });
  });

  it("returns 500 with error JSON when getUsers() throws (LOOP_USERS not set)", async () => {
    vi.stubEnv("LOOP_USERS", "");

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toHaveProperty("error");
    expect(body.error).toContain("LOOP_USERS");
  });
});
