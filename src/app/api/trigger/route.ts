import { NextResponse } from "next/server";
import { getConfig } from "@/lib/config";
import { triggerWorkflow } from "@/lib/github";

export async function POST() {
  try {
    const config = getConfig();
    await triggerWorkflow(config.org, config.repo, config.workflowFile);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/trigger error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
