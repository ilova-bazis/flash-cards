export type FlashcardTag = "Finance" | "Contracts" | "Zoning" | "Definitions" | string;

export interface Card {
  id: string;
  term: string;
  definition: string;
  letter: string;
  tags: FlashcardTag[];
  createdAt: string;
  updatedAt: string;
}

export interface Deck {
  id: string;
  letter: string;
  name: string;
  description: string;
  size: number;
  lastSyncedAt: string;
}

export interface SyncSnapshot {
  decks: Deck[];
  cards: Card[];
  lastUpdatedAt: string;
}

export interface SyncSummary {
  lastUpdatedAt: string;
  added: number;
  updated: number;
  removed: number;
}
