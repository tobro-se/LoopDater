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

export async function getLatestWorkflowRun(
  org: string,
  repo: string,
  workflowFile: string
): Promise<WorkflowRun | null> {
  const encoded = encodeURIComponent(workflowFile);
  const url = `https://api.github.com/repos/${org}/${repo}/actions/workflows/${encoded}/runs?per_page=1`;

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

  const data = (await res.json()) as {
    workflow_runs: Array<{
      id: number;
      status: string | null;
      conclusion: string | null;
      created_at: string;
      html_url: string;
    }>;
  };

  const run = data.workflow_runs[0];
  if (!run) return null;

  return {
    id: run.id,
    status: run.status,
    conclusion: run.conclusion,
    created_at: run.created_at,
    html_url: run.html_url,
  };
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
