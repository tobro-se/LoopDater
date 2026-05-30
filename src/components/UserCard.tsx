"use client";

import { useState } from "react";
import type { LoopUser } from "@/lib/config";
import type { WorkflowRun } from "@/lib/github";
import BuildStatus from "./BuildStatus";

interface UserCardProps {
  user: LoopUser;
  run: WorkflowRun | null;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

function daysUntilExpiry(buildDate: string): number {
  const expiry = new Date(buildDate).getTime() + 90 * 24 * 60 * 60 * 1000;
  return Math.floor((expiry - Date.now()) / (24 * 60 * 60 * 1000));
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}

export default function UserCard({ user, run }: UserCardProps) {
  const [triggering, setTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState<string | null>(null);
  const [triggered, setTriggered] = useState(false);

  const successRun =
    run?.conclusion === "success" ? run : null;
  const expiryDays = successRun ? daysUntilExpiry(successRun.created_at) : null;
  const expiryUrgent = expiryDays !== null && expiryDays < 14;

  async function handleRebuild() {
    setTriggering(true);
    setTriggerError(null);
    setTriggered(false);
    try {
      const res = await fetch("/api/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setTriggerError(data.error ?? "Unknown error triggering build.");
      } else {
        setTriggered(true);
      }
    } catch (err) {
      setTriggerError(String(err));
    } finally {
      setTriggering(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-800 p-6">
      {/* Avatar + name */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
          {getInitial(user.name)}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-100">{user.name}</h2>
          <p className="text-sm text-slate-400">{user.testflightEmail}</p>
        </div>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-2">
        <BuildStatus run={run} />
        {run && (
          <span className="text-sm text-slate-400">
            {timeAgo(run.created_at)}
          </span>
        )}
      </div>

      {/* TestFlight expiry */}
      {expiryDays !== null && (
        <p
          className={`text-sm font-medium ${
            expiryUrgent ? "text-red-400" : "text-slate-300"
          }`}
        >
          {expiryDays > 0
            ? `Expires in ${expiryDays} day${expiryDays !== 1 ? "s" : ""}`
            : "TestFlight build expired"}
        </p>
      )}

      {/* Trigger feedback */}
      {triggered && (
        <p className="text-sm text-green-400">Build triggered! Check GitHub Actions.</p>
      )}
      {triggerError && (
        <p className="text-sm text-red-400">Error: {triggerError}</p>
      )}

      {/* Actions */}
      <div className="mt-auto flex flex-col gap-3 pt-2">
        <button
          onClick={handleRebuild}
          disabled={triggering}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-base font-semibold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {triggering ? (
            <>
              <svg
                className="h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16 8 8 0 01-8-8z"
                />
              </svg>
              Triggering…
            </>
          ) : (
            "Rebuild Loop"
          )}
        </button>

        {run?.html_url && (
          <a
            href={run.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-sm text-blue-400 underline underline-offset-2 hover:text-blue-300"
          >
            View on GitHub →
          </a>
        )}
      </div>
    </div>
  );
}
