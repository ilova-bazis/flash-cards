import { NextRequest, NextResponse } from "next/server";

import { getCardsByLetter, getDeck } from "@/lib/mock-data";

export const revalidate = 0;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ letter: string }> },
) {
  const { letter } = await context.params;
  const deck = await getDeck(letter);

  if (!deck) {
    return NextResponse.json(
      { error: `Deck ${letter} not found.` },
      { status: 404 },
    );
  }

  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const limit =
    limitParam && !Number.isNaN(Number(limitParam))
      ? Number(limitParam)
      : undefined;

  const cards = await getCardsByLetter(letter);
  const payload = limit ? cards.slice(0, limit) : cards;

  return NextResponse.json({
    deck,
    cards: payload,
    total: cards.length,
  });
}
