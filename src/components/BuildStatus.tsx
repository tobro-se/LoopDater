import type { WorkflowRun } from "@/lib/github";

interface BuildStatusProps {
  run: WorkflowRun | null;
}

export default function BuildStatus({ run }: BuildStatusProps) {
  if (!run) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-700 px-3 py-1 text-sm font-medium text-slate-400">
        No builds yet
      </span>
    );
  }

  const { status, conclusion } = run;

  if (status === "in_progress" || status === "queued") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/20 px-3 py-1 text-sm font-medium text-yellow-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
        Building…
      </span>
    );
  }

  if (conclusion === "success") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/20 px-3 py-1 text-sm font-medium text-green-300">
        <span className="h-2 w-2 rounded-full bg-green-400" />
        Ready
      </span>
    );
  }

  if (conclusion === "failure" || conclusion === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-sm font-medium text-red-300">
        <span className="h-2 w-2 rounded-full bg-red-400" />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-slate-700 px-3 py-1 text-sm font-medium text-slate-400">
      Unknown
    </span>
  );
}
