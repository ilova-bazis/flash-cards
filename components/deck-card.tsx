"use client";

import Link from "next/link";
import { useTransition } from "react";

import { Deck } from "@/lib/types";
import { formatRelativeTime } from "@/lib/format";

type StudyMode = "flash" | "quiz" | "cram";

interface DeckCardProps {
  deck: Deck;
  href: string;
  onStudy?: (mode: StudyMode) => Promise<void> | void;
  accent?: string;
  progress?: {
    totalStudied: number;
    correct: number;
    streak: number;
    lastStudiedAt: number | null;
  } | null;
}

const modeLabels: Record<StudyMode, string> = {
  flash: "Flash",
  quiz: "Quiz",
  cram: "Cram",
};

export function DeckCard({ deck, href, onStudy, accent, progress }: DeckCardProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-stone-800 bg-stone-900/60 p-6 shadow-inner shadow-stone-950 transition hover:border-emerald-500 hover:shadow-emerald-500/20">
      <header className="flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <span
            aria-hidden
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-stone-800 font-medium text-emerald-300"
          >
            {deck.letter}
          </span>
          <Link
            href={href}
            className="group text-left text-2xl font-semibold text-white transition hover:text-emerald-300"
          >
            {deck.name}
            <span className="sr-only"> deck</span>
          </Link>
          <p className="text-sm text-stone-300">{deck.description}</p>
        </div>
        <span className="text-sm text-stone-500">
          Synced {formatRelativeTime(deck.lastSyncedAt)}
        </span>
      </header>

      <footer className="mt-6 flex flex-wrap items-center gap-3">
        <span className="rounded-full border border-stone-700 px-3 py-1 text-xs uppercase tracking-wide text-stone-200">
          {deck.size} terms
        </span>
        {progress && (
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            {progress.correct}/{progress.totalStudied} correct · Streak {progress.streak}
          </span>
        )}
        {onStudy && (
          <div className="flex items-center gap-2">
            {(Object.keys(modeLabels) as StudyMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  startTransition(async () => {
                    await onStudy(mode);
                  })
                }
                disabled={isPending}
                className="rounded-full border border-stone-800 bg-stone-950 px-3 py-1 text-xs font-medium text-stone-100 transition hover:border-emerald-500 hover:text-emerald-300 disabled:cursor-wait"
                style={
                  accent
                    ? {
                        boxShadow: `0 0 0 1px ${accent} inset`,
                      }
                    : undefined
                }
              >
                {modeLabels[mode]}
              </button>
            ))}
          </div>
        )}
      </footer>
    </article>
  );
}
