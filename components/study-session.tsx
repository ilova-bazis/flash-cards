"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { formatRelativeTime } from "@/lib/format";
import { Card, Deck } from "@/lib/types";

export type StudyMode = "flash" | "quiz" | "cram";

interface StudySessionProps {
  mode: StudyMode;
  deck: Deck;
  cards: Card[];
  onResult?: (result: {
    cardId: string;
    deckId: string;
    mode: StudyMode;
    grade?: "again" | "hard" | "good" | "easy";
  }) => void;
}

export function StudySession({
  mode,
  deck,
  cards,
  onResult,
}: StudySessionProps) {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link
          href={`/deck/${encodeURIComponent(deck.letter.toLowerCase())}`}
          className="self-start rounded-full border border-stone-800 px-3 py-1 text-xs uppercase tracking-widest text-stone-300 transition hover:border-emerald-400 hover:text-emerald-300"
        >
          ← Back to deck
        </Link>
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
          {mode === "flash"
            ? "Flash Mode"
            : mode === "quiz"
            ? "Quiz Mode"
            : "Cram Mode"}
        </p>
        <h1 className="text-3xl font-semibold text-white">{deck.name}</h1>
        <p className="text-sm text-stone-300">
          {deck.size} cards • synced {formatRelativeTime(deck.lastSyncedAt)}
        </p>
      </header>

      {mode === "flash" && (
        <FlashSession
          cards={cards}
          deckId={deck.id}
          onResult={onResult}
        />
      )}
      {mode === "quiz" && (
        <QuizSession
          cards={cards}
          deckId={deck.id}
          onResult={onResult}
        />
      )}
      {mode === "cram" && (
        <CramSession
          cards={cards}
          deckId={deck.id}
          onResult={onResult}
        />
      )}
    </div>
  );
}

function FlashSession({
  cards,
  deckId,
  onResult,
}: {
  cards: Card[];
  deckId: string;
  onResult?: StudySessionProps["onResult"];
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const card = cards[index];

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % cards.length);
    setRevealed(false);
  }, [cards.length]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
    setRevealed(false);
  }, [cards.length]);

  const handleReveal = useCallback(() => {
    setRevealed(true);
    onResult?.({
      cardId: card.id,
      deckId,
      mode: "flash",
      grade: "good",
    });
  }, [card.id, deckId, onResult]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) {
        return;
      }

      if (event.key === " ") {
        event.preventDefault();
        handleReveal();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev, handleReveal]);

  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-stone-800 bg-stone-900/60 p-8 shadow-inner shadow-stone-950">
      <header className="flex items-center justify-between text-sm text-stone-400">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <span className="uppercase tracking-widest text-emerald-400">
          Press Space to reveal
        </span>
      </header>

      <div className="rounded-2xl bg-stone-950 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
          Term
        </p>
        <p className="mt-4 text-3xl font-semibold text-white">{card.term}</p>
      </div>

      <div className="rounded-2xl border border-dashed border-stone-800 bg-stone-950/70 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-stone-500">
          Definition
        </p>
        <p className="mt-4 text-lg text-stone-300">
          {revealed ? card.definition : "Tap reveal to show the definition."}
        </p>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrev}
          className="rounded-full border border-stone-800 px-4 py-2 text-sm text-stone-300 transition hover:border-emerald-400 hover:text-emerald-300"
        >
          ← Previous
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReveal}
            className="rounded-full border border-emerald-500/60 bg-emerald-500/10 px-6 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
          >
            Reveal
          </button>
          <button
            type="button"
            onClick={goNext}
            className="rounded-full border border-stone-800 px-4 py-2 text-sm text-stone-300 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Next →
          </button>
        </div>
      </footer>
    </section>
  );
}

type QuizOption = {
  id: string;
  text: string;
  correct: boolean;
};

type QuizRound = {
  id: string;
  prompt: string;
  options: QuizOption[];
};

function buildQuizRounds(cards: Card[]): QuizRound[] {
  return cards.map((card) => {
    const distractors = cards
      .filter((candidate) => candidate.id !== card.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options: QuizOption[] = [
      { id: card.id, text: card.definition, correct: true },
      ...distractors.map((option) => ({
        id: option.id,
        text: option.definition,
        correct: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: card.id,
      prompt: card.term,
      options,
    };
  });
}

function QuizSession({
  cards,
  deckId,
  onResult,
}: {
  cards: Card[];
  deckId: string;
  onResult?: StudySessionProps["onResult"];
}) {
  const rounds = useMemo(() => buildQuizRounds(cards), [cards]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const current = rounds[index];

  const submitAnswer = useCallback(
    (option: QuizOption) => {
      if (selectedId) return;
      setSelectedId(option.id);
      if (option.correct) {
        setScore((prev) => prev + 1);
      }
      onResult?.({
        cardId: current.id,
        deckId,
        mode: "quiz",
        grade: option.correct ? "good" : "again",
      });
    },
    [selectedId, current.id, deckId, onResult],
  );

  const advance = useCallback(() => {
    setSelectedId(null);
    if (index + 1 >= rounds.length) {
      setCompleted(true);
      return;
    }
    setIndex((prev) => prev + 1);
  }, [index, rounds.length]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) {
        return;
      }

      if (!selectedId) {
        const optionIndex = Number(event.key) - 1;
        if (
          Number.isInteger(optionIndex) &&
          optionIndex >= 0 &&
          optionIndex < current.options.length
        ) {
          event.preventDefault();
          submitAnswer(current.options[optionIndex]);
        }
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        advance();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [advance, current, selectedId, submitAnswer]);

  if (completed) {
    return (
      <section className="flex flex-col gap-6 rounded-3xl border border-stone-800 bg-stone-900/60 p-8 text-center shadow-inner shadow-stone-950">
        <h2 className="text-3xl font-semibold text-white">Quiz complete!</h2>
        <p className="text-lg text-stone-300">
          You answered {score} out of {rounds.length} correctly.
        </p>
        <button
          type="button"
          onClick={() => {
            setIndex(0);
            setScore(0);
            setSelectedId(null);
            setCompleted(false);
          }}
          className="self-center rounded-full border border-emerald-500/60 bg-emerald-500/10 px-6 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
        >
          Restart quiz
        </button>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-stone-800 bg-stone-900/60 p-8 shadow-inner shadow-stone-950">
      <header className="flex items-center justify-between text-sm text-stone-400">
        <span>
          Question {index + 1} of {rounds.length}
        </span>
        <span className="uppercase tracking-widest text-emerald-400">
          Score {score}
        </span>
      </header>

      <div className="rounded-2xl bg-stone-950 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
          What does this term mean?
        </p>
        <p className="mt-4 text-3xl font-semibold text-white">
          {current.prompt}
        </p>
      </div>

      <div className="grid gap-4">
        {current.options.map((option) => {
          const isSelected = option.id === selectedId;
          const isCorrect = selectedId && option.correct;
          const isWrong = selectedId && isSelected && !option.correct;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => submitAnswer(option)}
              disabled={Boolean(selectedId)}
              className={`rounded-2xl border p-4 text-left text-sm transition ${
                isCorrect
                  ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200"
                  : isWrong
                  ? "border-red-500/70 bg-red-500/10 text-red-200"
                  : isSelected
                  ? "border-stone-600 bg-stone-900 text-stone-200"
                  : "border-stone-800 bg-stone-950 text-stone-300 hover:border-emerald-400 hover:text-emerald-200"
              }`}
            >
              {option.text}
            </button>
          );
        })}
      </div>

      <footer className="flex justify-end">
        <button
          type="button"
          onClick={advance}
          disabled={!selectedId}
          className="rounded-full border border-emerald-500/60 bg-emerald-500/10 px-6 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-stone-700 disabled:text-stone-500"
        >
          {index + 1 === rounds.length ? "Finish quiz" : "Next question"}
        </button>
      </footer>
    </section>
  );
}

function CramSession({
  cards,
  deckId,
  onResult,
}: {
  cards: Card[];
  deckId: string;
  onResult?: StudySessionProps["onResult"];
}) {
  const [index, setIndex] = useState(0);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, cards.length);
  }, [cards.length]);

  const handleFocus = useCallback(
    (cardId: string) => {
      onResult?.({
        cardId,
        deckId,
        mode: "cram",
      });
    },
    [deckId, onResult],
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setIndex((prev) => Math.min(prev + 1, cards.length - 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setIndex((prev) => Math.max(prev - 1, 0));
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cards.length]);

  useEffect(() => {
    const node = itemRefs.current[index];
    if (node) {
      node.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    if (cards[index]) {
      handleFocus(cards[index].id);
    }
  }, [cards, handleFocus, index]);

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-3xl border border-stone-800 bg-stone-900/60 p-8 shadow-inner shadow-stone-950">
        <p className="text-sm text-stone-300">
          Flip through the full list rapidly. Use the ↑/↓ keys or scroll to skim
          all definitions.
        </p>
      </div>
      <div className="grid gap-4">
        {cards.map((card, cardIndex) => (
          <article
            key={card.id}
            ref={(node) => {
              if (node) {
                itemRefs.current[cardIndex] = node;
              }
            }}
            onMouseEnter={() => handleFocus(card.id)}
            onFocus={() => handleFocus(card.id)}
            className={`rounded-2xl border bg-stone-950/80 p-6 transition hover:border-emerald-500/60 ${
              index === cardIndex
                ? "border-emerald-500/70 shadow-lg shadow-emerald-500/10"
                : "border-stone-800"
            }`}
          >
            <h3 className="text-lg font-semibold text-white">{card.term}</h3>
            <p className="mt-2 text-sm text-stone-300">{card.definition}</p>
            {card.tags.length > 0 && (
              <p className="mt-3 text-xs uppercase tracking-widest text-emerald-400">
                {card.tags.join(" · ")}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
