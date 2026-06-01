import { NextRequest, NextResponse } from "next/server";
import { getConfig } from "@/lib/config";
import { getLatestWorkflowRun } from "@/lib/github";
import type { WorkflowRun } from "@/lib/github";
import type { LoopConfig } from "@/lib/config";

function mockData(): { config: LoopConfig; run: WorkflowRun | null } {
  const now = new Date();
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();
  return {
    config: {
      org: "tobro-se",
      repo: "LoopWorkspace",
      workflowFile: "build_loop.yml",
      members: [
        { id: "lisen", name: "Lisen" },
        { id: "loke", name: "Loke" },
        { id: "maja", name: "Maja" },
      ],
    },
    run: {
      id: 1,
      status: "completed",
      conclusion: "success",
      created_at: daysAgo(3),
      html_url: "https://github.com/tobro-se/LoopWorkspace/actions/runs/1",
    },
  };
}

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("mock") === "true") {
    return NextResponse.json(mockData());
  }
  try {
    const config = getConfig();
    const run = await getLatestWorkflowRun(config.org, config.repo, config.workflowFile);
    return NextResponse.json({ config, run });
  } catch (err) {
    console.error("GET /api/builds error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
