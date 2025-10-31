import type { Deck } from "./types";

const STORAGE_KEY = "flashcards:deck-snapshot";

export interface StoredDeckSnapshot {
  decks: Deck[];
  lastSyncedAt?: string;
  changes?: {
    added: number;
    updated: number;
    removed: number;
    pendingTerms: number;
  };
}

export function readDeckSnapshot(): StoredDeckSnapshot | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredDeckSnapshot;
  } catch {
    return null;
  }
}

export function writeDeckSnapshot(snapshot: StoredDeckSnapshot) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage failures (e.g., private browsing / quota)
  }
}
