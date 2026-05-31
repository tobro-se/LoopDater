"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { LoopUser } from "@/lib/config";
import type { WorkflowRun } from "@/lib/github";
import UserCard from "@/components/UserCard";

interface BuildEntry {
  user: LoopUser;
  run: WorkflowRun | null;
}

function SkeletonCard() {
  return (
    <div className="flex animate-pulse flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-800 p-6">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-slate-700" />
        <div className="flex flex-col gap-2">
          <div className="h-5 w-32 rounded bg-slate-700" />
          <div className="h-4 w-44 rounded bg-slate-700" />
        </div>
      </div>
      <div className="h-7 w-24 rounded-full bg-slate-700" />
      <div className="h-4 w-36 rounded bg-slate-700" />
      <div className="mt-auto h-12 rounded-xl bg-slate-700" />
    </div>
  );
}

export default function HomePage() {
  const [builds, setBuilds] = useState<BuildEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const mock = process.env.NEXT_PUBLIC_MOCK === "true";
  const router = useRouter();

  async function handleSignOut() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/pin");
  }

  const fetchBuilds = useCallback(async () => {
    try {
      const res = await fetch(mock ? "/api/builds?mock=true" : "/api/builds");
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as BuildEntry[];
      setBuilds(data);
      setLastRefreshed(new Date());
      setError(null);
    } catch (err) {
      setError(String(err));
    }
  }, []);

  useEffect(() => {
    void fetchBuilds();
    const interval = setInterval(() => void fetchBuilds(), 30_000);
    return () => clearInterval(interval);
  }, [fetchBuilds]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 py-5 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-3xl flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              LoopDater
            </h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Keep your family&apos;s Loop app up to date
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/how-to"
              className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2"
            >
              How to update →
            </Link>
            <button
              onClick={() => void handleSignOut()}
              title="Lock"
              aria-label="Lock screen"
              className="flex items-center justify-center rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            >
              {/* Lock icon */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-3xl">
          {/* Last refreshed + manual refresh */}
          <div className="mb-5 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {lastRefreshed
                ? `Last updated ${lastRefreshed.toLocaleTimeString()} · auto-refreshes every 30s`
                : "Loading…"}
            </p>
            <button
              onClick={() => void fetchBuilds()}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            >
              Refresh
            </button>
          </div>

          {/* Error state */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              Failed to load builds: {error}
            </div>
          )}

          {/* Card grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {builds === null
              ? // Loading skeletons
                Array.from({ length: 2 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))
              : builds.map(({ user, run }) => (
                  <UserCard key={user.id} user={user} run={run} />
                ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-4 py-5">
        <p className="mx-auto max-w-3xl text-center text-xs text-slate-500">
          Always verify your Loop app is working correctly after an update. This
          tool triggers builds only — not a medical device.
        </p>
      </footer>
    </div>
  );
}
