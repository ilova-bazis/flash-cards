import { loadGlossarySnapshot } from "./glossary";
import type { Deck } from "./types";

function normalizeLetter(letter: string) {
  try {
    return decodeURIComponent(letter).toLowerCase();
  } catch {
    return letter.toLowerCase();
  }
}

export async function getSnapshot() {
  return loadGlossarySnapshot();
}

function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export async function getDecks() {
  const snapshot = await loadGlossarySnapshot();
  return snapshot.decks.slice();
}

export async function getDeck(letter?: string) {
  if (!letter) return undefined;
  const normalized = normalizeLetter(letter);
  const snapshot = await loadGlossarySnapshot();
  return snapshot.decks.find(
    (deck) => deck.letter.toLowerCase() === normalized,
  );
}

export async function getCardsByLetter(letter?: string) {
  if (!letter) return [];
  const normalized = normalizeLetter(letter);
  const snapshot = await loadGlossarySnapshot();
  return snapshot.cards.filter(
    (card) => card.letter.toLowerCase() === normalized,
  );
}

export async function getDeckSummary(letter: string): Promise<Deck | undefined> {
  const normalized = normalizeLetter(letter);
  const snapshot = await loadGlossarySnapshot();
  return snapshot.decks.find(
    (deck) => deck.letter.toLowerCase() === normalized,
  );
}

export async function getRandomDeck(count = 20) {
  const snapshot = await loadGlossarySnapshot();
  const pool = shuffleInPlace([...snapshot.cards]);
  const selected = pool.slice(0, Math.min(count, pool.length));

  const deck: Deck = {
    id: "deck-random",
    letter: "random",
    name: "Random Mix",
    description: "Shuffle of vocabulary terms across all letters.",
    size: selected.length,
    lastSyncedAt: snapshot.lastUpdatedAt,
  };

  return { deck, cards: selected };
}
