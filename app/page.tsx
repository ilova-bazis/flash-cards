import Link from "next/link";

import { DashboardDecks } from "@/components/dashboard-decks";
import { SectionHeading } from "@/components/section-heading";
import { fetchDecks } from "@/lib/api";

export default async function Home() {
  const decks = await fetchDecks();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-16 px-6 py-12">
      <section className="flex flex-col gap-6">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
          Real Estate Flashcards
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Master industry vocabulary with focused study decks.
        </h1>
        <p className="max-w-2xl text-base text-stone-300 sm:text-lg">
          Pick a letter to review all terms, launch a study mode, and stay in
          sync with the glossary your team curates on the server.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/deck/random"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-5 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
          >
            Study Random Mix
          </Link>
          <Link
            href="/questions"
            className="inline-flex items-center gap-2 rounded-full border border-orange-400/60 bg-orange-400/10 px-5 py-2 text-sm font-medium text-orange-200 transition hover:border-orange-300 hover:bg-orange-400/20"
          >
            Practice Questions
          </Link>
          <a
            href="#decks"
            className="inline-flex items-center gap-2 rounded-full border border-stone-700 px-5 py-2 text-sm font-medium text-stone-200 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Browse A–Z Decks
          </a>
        </div>
      </section>

      <SectionHeading
        eyebrow="Study Modes"
        title="Decks A–Z"
        description="Auto-generated decks based on the glossary snapshot pulled from the server."
        trailing={<span id="decks" />}
      />

      <DashboardDecks initialDecks={decks} />
    </main>
  );
}
