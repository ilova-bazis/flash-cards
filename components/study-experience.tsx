"use client";

import { useCallback, useMemo, useState } from "react";

import { useDeckSync } from "@/hooks/use-deck-sync";
import { useStudyProgress } from "@/hooks/use-study-progress";
import type { Card, Deck } from "@/lib/types";
import { fetchCardsByLetter } from "@/lib/api";

import { StudyToolbar } from "./study-toolbar";
import { StudySession, StudyMode } from "./study-session";

interface StudyExperienceProps {
  deck: Deck;
  cards: Card[];
  letter: string;
  mode: StudyMode;
}

export function StudyExperience({
  deck,
  cards: initialCards,
  letter,
  mode,
}: StudyExperienceProps) {
  const {
    decks,
    status,
    lastSyncedAt,
    sync,
    pendingCount,
    errorMessage,
  } = useDeckSync([deck]);

  const [cards, setCards] = useState(initialCards);
  const [syncError, setSyncError] = useState<string | null>(null);
  const { progress: progressMap, recordResult } = useStudyProgress([deck.id]);

  const hydratedDeck = useMemo(
    () => decks.find((candidate) => candidate.id === deck.id) ?? deck,
    [deck, decks],
  );

  const handleSync = useCallback(async () => {
    setSyncError(null);
    try {
      await sync();
      const payload = await fetchCardsByLetter(letter);
      setCards(payload.cards);
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "Failed to refresh cards.",
      );
    }
  }, [letter, sync]);

  return (
    <div className="flex flex-col gap-6">
      <StudyToolbar
        deckName={hydratedDeck.name}
        lastSyncedAt={lastSyncedAt ?? hydratedDeck.lastSyncedAt}
        onSync={handleSync}
        syncing={status === "syncing"}
        pendingUpdates={pendingCount}
        progress={progressMap[deck.id] ?? null}
      />
      {(syncError || errorMessage) && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {syncError ?? errorMessage}
        </p>
      )}
      <StudySession
        mode={mode}
        deck={hydratedDeck}
        cards={cards}
        onResult={recordResult}
      />
    </div>
  );
}
