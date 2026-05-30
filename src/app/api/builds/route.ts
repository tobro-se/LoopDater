import { NextRequest, NextResponse } from "next/server";
import { getUsers, getOrg } from "@/lib/config";
import { getLatestWorkflowRun } from "@/lib/github";
import type { WorkflowRun } from "@/lib/github";
import type { LoopUser } from "@/lib/config";

function mockData(): { user: LoopUser; run: WorkflowRun | null }[] {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();
  return [
    {
      user: { id: "daughter", name: "Emma", repo: "LoopWorkspace-Emma", workflowFile: "4 Build Loop.yml", testflightEmail: "emma@example.com" },
      run: { id: 1, status: "completed", conclusion: "success", created_at: daysAgo(3), html_url: "https://github.com" },
    },
    {
      user: { id: "exwife", name: "Sarah", repo: "LoopWorkspace-Sarah", workflowFile: "4 Build Loop.yml", testflightEmail: "sarah@example.com" },
      run: { id: 2, status: "completed", conclusion: "success", created_at: daysAgo(80), html_url: "https://github.com" },
    },
    {
      user: { id: "test-building", name: "Alex (building)", repo: "LoopWorkspace-Alex", workflowFile: "4 Build Loop.yml", testflightEmail: "alex@example.com" },
      run: { id: 3, status: "in_progress", conclusion: null, created_at: daysAgo(0), html_url: "https://github.com" },
    },
    {
      user: { id: "test-failed", name: "Jordan (failed)", repo: "LoopWorkspace-Jordan", workflowFile: "4 Build Loop.yml", testflightEmail: "jordan@example.com" },
      run: { id: 4, status: "completed", conclusion: "failure", created_at: daysAgo(1), html_url: "https://github.com" },
    },
  ];
}

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("mock") === "true") {
    return NextResponse.json(mockData());
  }
  try {
    const users = getUsers();
    const org = getOrg();

    const results = await Promise.all(
      users.map(async (user) => {
        try {
          const run = await getLatestWorkflowRun(org, user.repo, user.workflowFile);
          return { user, run };
        } catch (err) {
          console.error(`Failed to fetch run for ${user.id}:`, err);
          return { user, run: null };
        }
      })
    );

    return NextResponse.json(results);
  } catch (err) {
    console.error("GET /api/builds error:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
