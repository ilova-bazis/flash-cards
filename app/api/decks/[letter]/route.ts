import { NextRequest, NextResponse } from "next/server";

import { getDeck, getCardsByLetter } from "@/lib/mock-data";

export const revalidate = 0;

export async function GET(
  _request: NextRequest,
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

  const cards = await getCardsByLetter(letter);
  return NextResponse.json({ deck, cards });
}
