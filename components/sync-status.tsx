"use client";

import { useMemo, useTransition } from "react";

import { formatRelativeTime } from "@/lib/format";

interface SyncStatusProps {
  lastSyncedAt?: string;
  pendingCount?: number;
  onSync?: () => Promise<void> | void;
  status?: "idle" | "syncing" | "error";
  errorMessage?: string;
  changes?: {
    added: number;
    updated: number;
    removed: number;
    pendingTerms: number;
  };
}

export function SyncStatus({
  lastSyncedAt,
  pendingCount = 0,
  onSync,
  status = "idle",
  errorMessage,
  changes,
}: SyncStatusProps) {
  const [isPending, startTransition] = useTransition();

  const summary = useMemo(() => {
    if (status === "error") {
      return errorMessage ?? "Sync failed.";
    }

    if (!lastSyncedAt) {
      return "Never synced";
    }

    return `Last synced ${formatRelativeTime(lastSyncedAt)}`;
  }, [lastSyncedAt, status, errorMessage]);

  const outstanding =
    pendingCount > 0
      ? `${pendingCount} ${pendingCount === 1 ? "update ready" : "updates ready"}`
      : null;

  const syncing = status === "syncing" || isPending;
  const changeLine =
    changes && (changes.added || changes.updated || changes.removed)
      ? `${changes.added} added · ${changes.updated} updated · ${changes.removed} removed`
      : null;

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 shadow-inner shadow-stone-950 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-stone-200">{summary}</p>
        {outstanding && (
          <p className="text-xs uppercase tracking-widest text-emerald-400">
            {outstanding}
          </p>
        )}
        {changeLine && (
          <p className="text-xs text-stone-500">
            {changeLine}
          </p>
        )}
      </div>
      {onSync && (
        <button
          type="button"
          onClick={() => startTransition(async () => onSync())}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-transparent disabled:text-stone-400"
        >
          {syncing ? (
            <>
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Syncing…
            </>
          ) : (
            "Sync now"
          )}
        </button>
      )}
    </section>
  );
}
