import { notFound } from "next/navigation";

import { StudyExperience } from "@/components/study-experience";
import { getCardsByLetter, getDeck } from "@/lib/mock-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

type StudyPageProps = {
  params: Promise<{
    mode: string;
    letter: string;
  }>;
};

const supportedModes = ["flash", "quiz", "cram"] as const;

export default async function StudyPage({ params }: StudyPageProps) {
  const { mode: rawMode, letter: rawParam } = await params;
  const mode = rawMode.toLowerCase();
  if (!supportedModes.includes(mode as (typeof supportedModes)[number])) {
    notFound();
  }

  const rawLetter = decodeURIComponent(rawParam ?? "");
  const letter = rawLetter.toUpperCase();

  if (!letter) {
    notFound();
  }

  const normalizedLetter = letter.toLowerCase();
  const [deck, cards] = await Promise.all([
    getDeck(normalizedLetter),
    getCardsByLetter(normalizedLetter),
  ]);

  if (!deck || cards.length === 0) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <StudyExperience
        mode={mode as (typeof supportedModes)[number]}
        deck={deck}
        cards={cards}
        letter={letter}
      />
    </main>
  );
}
