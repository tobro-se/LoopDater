export interface WorkflowRun {
  id: number;
  status: string | null;
  conclusion: string | null;
  created_at: string;
  html_url: string;
}

function githubHeaders(): Record<string, string> {
  const pat = process.env.GITHUB_PAT;
  if (!pat) throw new Error("GITHUB_PAT environment variable is not set.");
  return {
    Authorization: `Bearer ${pat}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function fetchRuns(
  org: string,
  repo: string,
  workflowFile: string,
  query: string
): Promise<WorkflowRun[]> {
  const encoded = encodeURIComponent(workflowFile);
  const url = `https://api.github.com/repos/${org}/${repo}/actions/workflows/${encoded}/runs?${query}`;

  const res = await fetch(url, {
    headers: githubHeaders(),
    // Next.js 15: opt out of caching so we always get fresh data
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `GitHub API error ${res.status} fetching runs for ${repo}: ${text}`
    );
  }

  const data = (await res.json()) as { workflow_runs: WorkflowRun[] };

  return data.workflow_runs.map((run) => ({
    id: run.id,
    status: run.status,
    conclusion: run.conclusion,
    created_at: run.created_at,
    html_url: run.html_url,
  }));
}

/** Conclusions that mean something actually went wrong (not cancelled/skipped). */
const FAILED_CONCLUSIONS = ["failure", "timed_out", "startup_failure"];

export function isFailedRun(run: WorkflowRun | null): boolean {
  return (
    !!run &&
    run.status === "completed" &&
    run.conclusion !== null &&
    FAILED_CONCLUSIONS.includes(run.conclusion)
  );
}

export interface BuildSummary {
  /** Newest successful run, i.e. the build that is safe to install. */
  lastSuccess: WorkflowRun | null;
  /**
   * Newest run that was not cancelled/skipped (cancelled runs are usually
   * "nothing to rebuild" and say nothing about build health).
   */
  latest: WorkflowRun | null;
}

export async function getBuildSummary(
  org: string,
  repo: string,
  workflowFile: string
): Promise<BuildSummary> {
  const [successRuns, recentRuns] = await Promise.all([
    fetchRuns(org, repo, workflowFile, "status=success&per_page=1"),
    fetchRuns(org, repo, workflowFile, "per_page=10"),
  ]);

  const latest =
    recentRuns.find(
      (r) => r.conclusion !== "cancelled" && r.conclusion !== "skipped"
    ) ?? null;

  return { lastSuccess: successRuns[0] ?? null, latest };
}

export async function triggerWorkflow(
  org: string,
  repo: string,
  workflowFile: string
): Promise<void> {
  // Fetch default branch first so we can pass a valid ref
  const repoRes = await fetch(`https://api.github.com/repos/${org}/${repo}`, {
    headers: githubHeaders(),
    cache: "no-store",
  });

  if (!repoRes.ok) {
    const text = await repoRes.text();
    throw new Error(
      `GitHub API error ${repoRes.status} fetching repo info for ${repo}: ${text}`
    );
  }

  const repoData = (await repoRes.json()) as { default_branch: string };
  const branch = repoData.default_branch ?? "main";

  const encoded = encodeURIComponent(workflowFile);
  const url = `https://api.github.com/repos/${org}/${repo}/actions/workflows/${encoded}/dispatches`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      ...githubHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ref: branch }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `GitHub API error ${res.status} triggering workflow for ${repo}: ${text}`
    );
  }
}
