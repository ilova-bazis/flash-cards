"use client";

import { useStudyProgress } from "@/hooks/use-study-progress";

interface DeckProgressSummaryProps {
  deckId: string;
}

export function DeckProgressSummary({ deckId }: DeckProgressSummaryProps) {
  const { progress } = useStudyProgress([deckId]);
  const details = progress[deckId];

  if (!details) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-sm text-stone-200">
      <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
        Progress
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-300">
        <span>
          Studied <strong className="text-emerald-300">{details.totalStudied}</strong>
        </span>
        <span aria-hidden className="text-stone-700">
          •
        </span>
        <span>
          Correct <strong className="text-emerald-300">{details.correct}</strong>
        </span>
        <span aria-hidden className="text-stone-700">
          •
        </span>
        <span>
          Streak <strong className="text-emerald-300">{details.streak}</strong>
        </span>
      </div>
    </section>
  );
}
