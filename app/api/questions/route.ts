import { NextResponse } from "next/server";

import { loadQuestionBank } from "@/lib/questions";

export const revalidate = 0;

export async function GET() {
  const questions = await loadQuestionBank();
  return NextResponse.json({ questions });
}
