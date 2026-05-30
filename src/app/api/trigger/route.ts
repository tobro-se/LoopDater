import { NextRequest, NextResponse } from "next/server";
import { getUserById, getOrg } from "@/lib/config";
import { triggerWorkflow } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { userId?: string };
    const { userId } = body;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid userId in request body." },
        { status: 400 }
      );
    }

    const user = getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { error: `No user found with id "${userId}".` },
        { status: 404 }
      );
    }

    const org = getOrg();
    await triggerWorkflow(org, user.repo, user.workflowFile);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/trigger error:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
