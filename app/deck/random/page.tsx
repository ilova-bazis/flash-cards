import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionHeading } from "@/components/section-heading";
import { DeckProgressSummary } from "@/components/deck-progress-summary";
import { formatDate } from "@/lib/format";
import { getRandomDeck } from "@/lib/mock-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const studyModes = [
  { mode: "flash", label: "Flash" },
  { mode: "quiz", label: "Quiz" },
  { mode: "cram", label: "Cram" },
] as const;

export default async function RandomDeckPage() {
  const { deck, cards } = await getRandomDeck(24);

  if (cards.length === 0) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <SectionHeading
        eyebrow="Deck Overview"
        title={deck.name}
        description="A spontaneous mix of terms pulled from every letter. Refresh to reshuffle."
        trailing={
          <div className="flex flex-wrap items-center gap-2">
            {studyModes.map(({ mode, label }) => (
              <Link
                key={mode}
                href={`/study/${mode}/random`}
                className="rounded-full border border-emerald-500/60 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/10"
              >
                Start {label}
              </Link>
            ))}
            <Link
              href="/deck/random"
              className="rounded-full border border-stone-700 px-4 py-2 text-sm text-stone-200 transition hover:border-emerald-400 hover:text-emerald-300"
            >
              Reshuffle
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Metric label="Cards" value={deck.size.toString()} />
        <Metric label="Refreshed" value={formatDate(deck.lastSyncedAt)} />
        <Metric label="Letter" value="Mixed" />
      </div>

      <DeckProgressSummary deckId={deck.id} />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-white">Cards</h2>
        <div className="overflow-hidden rounded-2xl border border-stone-800">
          <table className="min-w-full divide-y divide-stone-800">
            <thead className="bg-stone-900/70">
              <tr>
                <Th>Letter</Th>
                <Th>Term</Th>
                <Th>Definition</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-900">
              {cards.map((card) => (
                <tr key={card.id} className="bg-stone-950">
                  <Td className="w-1/6 font-medium text-emerald-300">
                    {card.letter}
                  </Td>
                  <Td className="w-1/4 font-medium text-white">{card.term}</Td>
                  <Td className="w-7/12 text-sm text-stone-300">
                    {card.definition}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-stone-800 bg-stone-900/40 p-4">
      <p className="text-xs uppercase tracking-[0.35em] text-stone-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-stone-400">
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-4 align-top ${className}`}>{children}</td>;
}
