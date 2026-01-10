import { Card, Deck } from "./types";

const baseHeaders = {
  "Content-Type": "application/json",
};

function getBaseUrl() {
  if (typeof window !== "undefined") {
    return "";
  }

  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    console.log(message);
    console.log(response.status);
    throw new Error(message || `Request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchDecks(): Promise<Deck[]> {
  const response = await fetch(`${getBaseUrl()}/api/decks`, {
    headers: baseHeaders,
    cache: "no-store",
  });
  const { decks } = await handleResponse<{ decks: Deck[] }>(response);
  return decks;
}

export async function fetchDeckSnapshot(
  letter: string,
): Promise<{ deck: Deck; cards: Card[] }> {
  const normalized = encodeURIComponent(letter.toLowerCase());
  const response = await fetch(
    `${getBaseUrl()}/api/decks/${normalized}`,
    {
      headers: baseHeaders,
      cache: "no-store",
    },
  );

  return handleResponse<{ deck: Deck; cards: Card[] }>(response);
}

export async function fetchCardsByLetter(
  letter: string,
  limit?: number,
): Promise<{ deck: Deck; cards: Card[]; total: number }> {
  const query = new URLSearchParams();
  if (limit) {
    query.set("limit", limit.toString());
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";
  const normalized = encodeURIComponent(letter.toLowerCase());
  const response = await fetch(
    `${getBaseUrl()}/api/decks/${normalized}/cards${suffix}`,
    {
      headers: baseHeaders,
      cache: "no-store",
    },
  );

  return handleResponse<{ deck: Deck; cards: Card[]; total: number }>(response);
}
