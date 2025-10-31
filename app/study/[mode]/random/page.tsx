import { notFound } from "next/navigation";

import { StudyExperience } from "@/components/study-experience";
import { getRandomDeck } from "@/lib/mock-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

type RandomStudyPageProps = {
  params: Promise<{
    mode: string;
  }>;
};

const supportedModes = ["flash", "quiz", "cram"] as const;

export default async function RandomStudyPage({ params }: RandomStudyPageProps) {
  const { mode: rawMode } = await params;
  const mode = rawMode.toLowerCase();

  if (!supportedModes.includes(mode as (typeof supportedModes)[number])) {
    notFound();
  }

  const { deck, cards } = await getRandomDeck(24);

  if (cards.length === 0) {
    notFound();
  }

  const randomizedDeck = {
    ...deck,
    letter: "random",
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <StudyExperience
        mode={mode as (typeof supportedModes)[number]}
        deck={randomizedDeck}
        cards={cards}
        letter="random"
      />
    </main>
  );
}
