export interface LoopUser {
  id: string;
  name: string;
  repo: string;
  workflowFile: string;
  testflightEmail: string;
}

export function getUsers(): LoopUser[] {
  const raw = process.env.LOOP_USERS;
  if (!raw) {
    throw new Error("LOOP_USERS environment variable is not set.");
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error("LOOP_USERS must be a JSON array.");
    }
    return parsed as LoopUser[];
  } catch (err) {
    throw new Error(`Failed to parse LOOP_USERS: ${String(err)}`);
  }
}

export function getUserById(id: string): LoopUser | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getOrg(): string {
  const org = process.env.GITHUB_ORG;
  if (!org) {
    throw new Error("GITHUB_ORG environment variable is not set.");
  }
  return org;
}
