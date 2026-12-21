import { isFailedRun } from "@/lib/github";
import type { WorkflowRun } from "@/lib/github";

interface BuildStatusProps {
  /** Newest successful run (the installable build). */
  run: WorkflowRun | null;
  /** Newest non-cancelled run, used when there is no successful build. */
  latest?: WorkflowRun | null;
}

export default function BuildStatus({ run, latest = null }: BuildStatusProps) {
  if (run) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/20 px-3 py-1 text-sm font-medium text-green-300">
        <span className="h-2 w-2 rounded-full bg-green-400" />
        Ready
      </span>
    );
  }

  if (latest && (latest.status === "in_progress" || latest.status === "queued")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/20 px-3 py-1 text-sm font-medium text-yellow-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
        Building…
      </span>
    );
  }

  if (isFailedRun(latest)) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-sm font-medium text-red-300">
        <span className="h-2 w-2 rounded-full bg-red-400" />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-slate-700 px-3 py-1 text-sm font-medium text-slate-400">
      No successful build yet
    </span>
  );
}
