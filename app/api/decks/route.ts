import { NextResponse } from "next/server";

import { getDecks } from "@/lib/mock-data";

export const revalidate = 0;

export async function GET() {
  const decks = await getDecks();
  return NextResponse.json({ decks });
}
