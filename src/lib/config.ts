export interface LoopMember {
  id: string;
  name: string;
}

export interface LoopConfig {
  org: string;
  repo: string;
  workflowFile: string;
  members: LoopMember[];
}

export function getConfig(): LoopConfig {
  const org = process.env.GITHUB_ORG;
  const repo = process.env.LOOP_REPO;
  const workflowFile = process.env.LOOP_WORKFLOW_FILE || "build_loop.yml";
  const raw = process.env.LOOP_MEMBERS;

  if (!org) throw new Error("GITHUB_ORG is not set.");
  if (!repo) throw new Error("LOOP_REPO is not set.");
  if (!raw) throw new Error("LOOP_MEMBERS is not set.");

  const members = JSON.parse(raw) as LoopMember[];
  return { org, repo, workflowFile, members };
}
