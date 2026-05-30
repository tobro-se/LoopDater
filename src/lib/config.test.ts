import { describe, it, expect, afterEach, vi } from "vitest";
import { getUsers, getUserById, getOrg } from "@/lib/config";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getUsers()", () => {
  it("throws when LOOP_USERS is not set", () => {
    vi.stubEnv("LOOP_USERS", "");
    expect(() => getUsers()).toThrow("LOOP_USERS environment variable is not set.");
  });

  it("throws when LOOP_USERS is invalid JSON", () => {
    vi.stubEnv("LOOP_USERS", "not-json");
    expect(() => getUsers()).toThrow("Failed to parse LOOP_USERS:");
  });

  it("throws when LOOP_USERS is not an array", () => {
    vi.stubEnv("LOOP_USERS", JSON.stringify({ id: "a" }));
    expect(() => getUsers()).toThrow("LOOP_USERS must be a JSON array.");
  });

  it("returns parsed array of users", () => {
    const users = [
      { id: "u1", name: "Alice", repo: "loop-alice", workflowFile: "build.yml", testflightEmail: "alice@example.com" },
    ];
    vi.stubEnv("LOOP_USERS", JSON.stringify(users));
    expect(getUsers()).toEqual(users);
  });
});

describe("getUserById()", () => {
  const users = [
    { id: "u1", name: "Alice", repo: "loop-alice", workflowFile: "build.yml", testflightEmail: "alice@example.com" },
    { id: "u2", name: "Bob", repo: "loop-bob", workflowFile: "build.yml", testflightEmail: "bob@example.com" },
  ];

  it("returns correct user by id", () => {
    vi.stubEnv("LOOP_USERS", JSON.stringify(users));
    expect(getUserById("u2")).toEqual(users[1]);
  });

  it("returns undefined for unknown id", () => {
    vi.stubEnv("LOOP_USERS", JSON.stringify(users));
    expect(getUserById("unknown")).toBeUndefined();
  });
});

describe("getOrg()", () => {
  it("throws when GITHUB_ORG is not set", () => {
    vi.stubEnv("GITHUB_ORG", "");
    expect(() => getOrg()).toThrow("GITHUB_ORG environment variable is not set.");
  });

  it("returns the org string", () => {
    vi.stubEnv("GITHUB_ORG", "my-org");
    expect(getOrg()).toBe("my-org");
  });
});
