"use client";

import { useTransition } from "react";

import { formatRelativeTime } from "@/lib/format";

interface StudyToolbarProps {
  deckName: string;
  lastSyncedAt?: string;
  onSync?: () => Promise<void> | void;
  syncing?: boolean;
  pendingUpdates?: number;
  progress?: {
    totalStudied: number;
    correct: number;
    streak: number;
    lastStudiedAt: number | null;
  } | null;
}

export function StudyToolbar({
  deckName,
  lastSyncedAt,
  onSync,
  syncing = false,
  pendingUpdates = 0,
  progress,
}: StudyToolbarProps) {
  const [isPending, startTransition] = useTransition();

  const showSync = Boolean(onSync);
  const outstanding =
    pendingUpdates > 0
      ? `${pendingUpdates} ${pendingUpdates === 1 ? "update" : "updates"} ready`
      : null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-stone-800 bg-stone-900/60 px-4 py-3 shadow-inner shadow-stone-950 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-white">{deckName}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
          <span>
            {lastSyncedAt
              ? `Synced ${formatRelativeTime(lastSyncedAt)}`
              : "Sync status unavailable"}
          </span>
          {progress && (
            <>
              <span aria-hidden className="text-stone-700">
                •
              </span>
              <span>{progress.totalStudied} studied</span>
              <span aria-hidden className="text-stone-700">
                •
              </span>
              <span>{progress.correct} correct</span>
              <span aria-hidden className="text-stone-700">
                •
              </span>
              <span>Streak {progress.streak}</span>
            </>
          )}
        </div>
        {outstanding && (
          <p className="text-xs uppercase tracking-widest text-emerald-400">
            {outstanding}
          </p>
        )}
      </div>

      {showSync && onSync && (
        <button
          type="button"
          disabled={syncing || isPending}
          onClick={() => startTransition(async () => onSync())}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-transparent disabled:text-stone-500"
        >
          {syncing || isPending ? (
            <>
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Syncing…
            </>
          ) : (
            "Sync now"
          )}
        </button>
      )}
    </div>
  );
}
