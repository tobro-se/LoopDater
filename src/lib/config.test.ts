import { describe, it, expect, afterEach, vi } from "vitest";
import { getConfig } from "@/lib/config";

const validMembers = JSON.stringify([
  { id: "lisen", name: "Lisen" },
  { id: "loke", name: "Loke" },
]);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getConfig()", () => {
  it("throws when GITHUB_ORG is not set", () => {
    vi.stubEnv("GITHUB_ORG", "");
    vi.stubEnv("LOOP_REPO", "LoopWorkspace");
    vi.stubEnv("LOOP_MEMBERS", validMembers);
    expect(() => getConfig()).toThrow("GITHUB_ORG is not set.");
  });

  it("throws when LOOP_REPO is not set", () => {
    vi.stubEnv("GITHUB_ORG", "my-org");
    vi.stubEnv("LOOP_REPO", "");
    vi.stubEnv("LOOP_MEMBERS", validMembers);
    expect(() => getConfig()).toThrow("LOOP_REPO is not set.");
  });

  it("throws when LOOP_MEMBERS is not set", () => {
    vi.stubEnv("GITHUB_ORG", "my-org");
    vi.stubEnv("LOOP_REPO", "LoopWorkspace");
    vi.stubEnv("LOOP_MEMBERS", "");
    expect(() => getConfig()).toThrow("LOOP_MEMBERS is not set.");
  });

  it("returns config with default workflowFile when LOOP_WORKFLOW_FILE is not set", () => {
    vi.stubEnv("GITHUB_ORG", "my-org");
    vi.stubEnv("LOOP_REPO", "LoopWorkspace");
    vi.stubEnv("LOOP_MEMBERS", validMembers);
    vi.stubEnv("LOOP_WORKFLOW_FILE", "");
    const config = getConfig();
    expect(config.workflowFile).toBe("build_loop.yml");
  });

  it("returns parsed config", () => {
    vi.stubEnv("GITHUB_ORG", "my-org");
    vi.stubEnv("LOOP_REPO", "LoopWorkspace");
    vi.stubEnv("LOOP_WORKFLOW_FILE", "build.yml");
    vi.stubEnv("LOOP_MEMBERS", validMembers);
    const config = getConfig();
    expect(config).toEqual({
      org: "my-org",
      repo: "LoopWorkspace",
      workflowFile: "build.yml",
      members: [
        { id: "lisen", name: "Lisen" },
        { id: "loke", name: "Loke" },
      ],
    });
  });
});
