import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { POST } from "@/app/api/trigger/route";
import { NextRequest } from "next/server";

vi.mock("@/lib/github", () => ({
  triggerWorkflow: vi.fn(),
}));

import { triggerWorkflow } from "@/lib/github";

const mockTriggerWorkflow = vi.mocked(triggerWorkflow);

const users = [
  { id: "u1", name: "Alice", repo: "loop-alice", workflowFile: "build.yml", testflightEmail: "alice@example.com" },
];

function makeRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/trigger", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("LOOP_USERS", JSON.stringify(users));
  vi.stubEnv("GITHUB_ORG", "test-org");
});

afterEach(() => {
  vi.unstubAllEnvs();
  mockTriggerWorkflow.mockReset();
});

describe("POST /api/trigger", () => {
  it("returns 400 when userId is missing from body", async () => {
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/userId/);
  });

  it("returns 404 when userId does not match any user", async () => {
    const res = await POST(makeRequest({ userId: "unknown" }));
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error).toContain("unknown");
  });

  it("returns { ok: true } on success", async () => {
    mockTriggerWorkflow.mockResolvedValue(undefined);
    const res = await POST(makeRequest({ userId: "u1" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ ok: true });
  });

  it("returns 500 when triggerWorkflow throws", async () => {
    mockTriggerWorkflow.mockRejectedValue(new Error("API down"));
    const res = await POST(makeRequest({ userId: "u1" }));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toContain("API down");
  });
});
