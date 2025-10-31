"use client";

import { useDeckSync } from "@/hooks/use-deck-sync";
import { useStudyProgress } from "@/hooks/use-study-progress";
import type { Deck } from "@/lib/types";

import { DeckCard } from "./deck-card";
import { SyncStatus } from "./sync-status";

interface DashboardDecksProps {
  initialDecks: Deck[];
}

export function DashboardDecks({ initialDecks }: DashboardDecksProps) {
  const {
    decks,
    status,
    errorMessage,
    pendingCount,
    lastSyncedAt,
    sync,
    changes,
  } = useDeckSync(initialDecks);

  const { progress: progressMap } = useStudyProgress(
    decks.map((deck) => deck.id),
  );

  return (
    <section className="flex flex-col gap-6">
      <SyncStatus
        lastSyncedAt={lastSyncedAt}
        pendingCount={pendingCount}
        onSync={sync}
        status={status}
        errorMessage={errorMessage}
        changes={changes}
      />

      {decks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-800 bg-stone-900/50 p-12 text-center">
          <p className="text-base text-stone-400">
            No decks available yet. Run a sync once the server publishes the
            glossary.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              href={`/deck/${encodeURIComponent(deck.letter.toLowerCase())}`}
              progress={progressMap[deck.id] ?? null}
            />
          ))}
        </div>
      )}
    </section>
  );
}
