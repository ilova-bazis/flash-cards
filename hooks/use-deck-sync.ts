"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { readDeckSnapshot, writeDeckSnapshot } from "@/lib/deck-storage";
import { Deck } from "@/lib/types";

const SYNC_INTERVAL_MS = 60_000;

type SyncStatus = "idle" | "syncing" | "error";

interface DiffSummary {
  added: number;
  updated: number;
  removed: number;
  pendingTerms: number;
}

function computeDiff(prev: Deck[], next: Deck[]): DiffSummary {
  const prevMap = new Map(prev.map((deck) => [deck.id, deck]));
  const nextMap = new Map(next.map((deck) => [deck.id, deck]));

  const added = next.filter((deck) => !prevMap.has(deck.id));
  const removed = prev.filter((deck) => !nextMap.has(deck.id));
  const updated = next.filter((deck) => {
    const previous = prevMap.get(deck.id);
    if (!previous) return false;
    return (
      previous.size !== deck.size || previous.lastSyncedAt !== deck.lastSyncedAt
    );
  });

  const previousTotal = prev.reduce((sum, deck) => sum + deck.size, 0);
  const nextTotal = next.reduce((sum, deck) => sum + deck.size, 0);
  const pendingTerms = Math.max(0, nextTotal - previousTotal);

  return {
    added: added.length,
    removed: removed.length,
    updated: updated.length,
    pendingTerms,
  };
}

export function useDeckSync(initialDecks: Deck[]) {
  const [decks, setDecks] = useState<Deck[]>(initialDecks);
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [pendingCount, setPendingCount] = useState(0);
  const [changes, setChanges] = useState<DiffSummary>({
    added: 0,
    removed: 0,
    updated: 0,
    pendingTerms: 0,
  });
  const lastSyncedAt = useMemo(
    () => decks[0]?.lastSyncedAt ?? initialDecks[0]?.lastSyncedAt,
    [decks, initialDecks],
  );

  const previousDecksRef = useRef<Deck[]>(initialDecks);
  const inFlightRef = useRef(false);

  const sync = useCallback(async () => {
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    setStatus("syncing");
    setErrorMessage(undefined);

    try {
      const response = await fetch("/api/decks", {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Sync failed with status ${response.status}`);
      }

      const data = (await response.json()) as { decks: Deck[] };
      const diff = computeDiff(previousDecksRef.current, data.decks);

      setDecks(data.decks);
      setChanges(diff);
      setPendingCount(diff.pendingTerms || diff.updated || diff.added);
      previousDecksRef.current = data.decks;

      writeDeckSnapshot({
        decks: data.decks,
        lastSyncedAt: data.decks[0]?.lastSyncedAt,
        changes: diff,
      });

      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unexpected sync error.",
      );
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = readDeckSnapshot();
    if (stored?.decks?.length) {
      setDecks(stored.decks);
      if (stored.changes) {
        setChanges(stored.changes);
        setPendingCount(
          stored.changes.pendingTerms ||
            stored.changes.updated ||
            stored.changes.added,
        );
      }
      previousDecksRef.current = stored.decks;
    }
  }, []);

  useEffect(() => {
    previousDecksRef.current = decks;
  }, [decks]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const interval = window.setInterval(() => {
      void sync();
    }, SYNC_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void sync();
      }
    };

    window.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [sync]);

  return {
    decks,
    status,
    errorMessage,
    pendingCount,
    lastSyncedAt,
    sync,
    changes,
  };
}
