"use client";

import { useState } from "react";

import type { Question } from "@/lib/questions";

interface QuestionListProps {
  questions: Question[];
}

export function QuestionList({ questions }: QuestionListProps) {
  return (
    <div className="space-y-4">
      {questions.map((question) => (
        <QuestionCard key={question.id} question={question} />
      ))}
    </div>
  );
}

function QuestionCard({ question }: { question: Question }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const isCorrect = (label: string) =>
    selected === label && label === question.correctOption;
  const isIncorrect = (label: string) =>
    selected === label && label !== question.correctOption;

  const revealAnswer = () => {
    setRevealed(true);
    if (!selected) {
      setSelected(question.correctOption);
    }
  };

  return (
    <article className="rounded-3xl border border-stone-800 bg-stone-900/60 p-6 shadow-inner shadow-stone-950">
      <header className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
          Exam Practice
        </p>
        <h2 className="text-lg font-semibold text-white">{question.prompt}</h2>
      </header>

      <div className="mt-4 grid gap-3">
        {question.options.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => {
              setSelected(option.label);
              setRevealed(true);
            }}
            className={`flex items-start gap-4 rounded-2xl border px-4 py-3 text-left transition ${
              isCorrect(option.label)
                ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200"
                : isIncorrect(option.label)
                ? "border-red-500/70 bg-red-500/10 text-red-200"
                : "border-stone-800 bg-stone-950 text-stone-200 hover:border-emerald-400 hover:text-emerald-200"
            }`}
          >
            <span className="font-semibold">{option.label}.</span>
            <span>{option.text}</span>
          </button>
        ))}
      </div>

      <footer className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={revealAnswer}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
        >
          Reveal Answer
        </button>
        {revealed && (
          <div className="text-sm text-stone-300">
            <p>
              Correct answer:{" "}
              <span className="font-semibold text-emerald-300">
                {question.correctOption}
              </span>
            </p>
            {question.explanation && (
              <p className="mt-1 text-xs text-stone-400">
                {question.explanation}
              </p>
            )}
          </div>
        )}
      </footer>
    </article>
  );
}
