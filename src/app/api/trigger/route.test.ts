import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { POST } from "@/app/api/trigger/route";

vi.mock("@/lib/github", () => ({
  triggerWorkflow: vi.fn(),
}));

import { triggerWorkflow } from "@/lib/github";

const mockTriggerWorkflow = vi.mocked(triggerWorkflow);

beforeEach(() => {
  vi.stubEnv("GITHUB_ORG", "test-org");
  vi.stubEnv("LOOP_REPO", "LoopWorkspace");
  vi.stubEnv("LOOP_WORKFLOW_FILE", "build_loop.yml");
  vi.stubEnv("LOOP_MEMBERS", JSON.stringify([{ id: "lisen", name: "Lisen" }]));
});

afterEach(() => {
  vi.unstubAllEnvs();
  mockTriggerWorkflow.mockReset();
});

describe("POST /api/trigger", () => {
  it("returns { ok: true } on success", async () => {
    mockTriggerWorkflow.mockResolvedValue(undefined);
    const res = await POST();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ ok: true });
  });

  it("calls triggerWorkflow with org, repo, workflowFile from config", async () => {
    mockTriggerWorkflow.mockResolvedValue(undefined);
    await POST();
    expect(mockTriggerWorkflow).toHaveBeenCalledWith(
      "test-org",
      "LoopWorkspace",
      "build_loop.yml"
    );
  });

  it("returns 500 when triggerWorkflow throws", async () => {
    mockTriggerWorkflow.mockRejectedValue(new Error("API down"));
    const res = await POST();
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toContain("API down");
  });

  it("returns 500 when getConfig() throws (LOOP_REPO not set)", async () => {
    vi.stubEnv("LOOP_REPO", "");
    const res = await POST();
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toContain("LOOP_REPO");
  });
});
