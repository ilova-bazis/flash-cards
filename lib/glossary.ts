import { readFile, stat } from "fs/promises";
import path from "path";

import type { Card, Deck, SyncSnapshot } from "./types";

type CachedSnapshot = {
  snapshot: SyncSnapshot;
  mtimeMs: number;
};

let cache: CachedSnapshot | null = null;

const GLOSSARY_PATH = path.join(process.cwd(), "app/deck/glossary.csv");

function toSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toLetter(value: string) {
  const match = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .match(/[a-z]/i);
  return match ? match[0].toUpperCase() : "#";
}

function parseGlossary(content: string, timestamp: string): SyncSnapshot {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  // Drop header if present
  const [, ...rows] =
    lines[0] && lines[0].toLowerCase().startsWith("term,definition")
      ? lines
      : ["", ...lines];

  const cards: Card[] = [];
  const deckMap = new Map<string, Deck>();
  const seenIds = new Set<string>();

  for (const row of rows) {
    const [rawTerm, ...rest] = row.split(",");
    const term = (rawTerm ?? "").trim();
    const definition = rest.join(",").trim();

    if (!term || !definition) {
      continue;
    }

    const letter = toLetter(term);
    const id = `${letter.toLowerCase()}-${toSlug(term)}`;

    if (seenIds.has(id)) {
      continue;
    }

    seenIds.add(id);

    cards.push({
      id,
      term,
      definition,
      letter,
      tags: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const existingDeck = deckMap.get(letter);
    if (!existingDeck) {
      deckMap.set(letter, {
        id: `deck-${letter.toLowerCase()}`,
        letter,
        name: `Letter ${letter}`,
        description: `Glossary terms starting with letter ${letter}.`,
        size: 1,
        lastSyncedAt: timestamp,
      });
    } else {
      existingDeck.size += 1;
    }
  }

  cards.sort((a, b) => a.term.localeCompare(b.term));
  const decks = Array.from(deckMap.values()).sort((a, b) =>
    a.letter.localeCompare(b.letter),
  );

  return {
    decks,
    cards,
    lastUpdatedAt: timestamp,
  };
}

export async function loadGlossarySnapshot(): Promise<SyncSnapshot> {
  const fileStats = await stat(GLOSSARY_PATH);
  if (cache && cache.mtimeMs === fileStats.mtimeMs) {
    return cache.snapshot;
  }

  const content = await readFile(GLOSSARY_PATH, "utf8");
  const timestamp = fileStats.mtime.toISOString();
  const snapshot = parseGlossary(content, timestamp);

  cache = {
    snapshot,
    mtimeMs: fileStats.mtimeMs,
  };

  return snapshot;
}
