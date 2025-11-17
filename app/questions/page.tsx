import { QuestionList } from "@/components/question-list";
import { SectionHeading } from "@/components/section-heading";
import { loadQuestionBank } from "@/lib/questions";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

export default async function QuestionsPage() {
  const questions = await loadQuestionBank();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-12 px-6 py-12">
      <section className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
          Exam Practice
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Test yourself with 101 licensing questions.
        </h1>
        <p className="max-w-3xl text-base text-stone-300 sm:text-lg">
          Multiple-choice questions modeled after common real-estate exam
          prompts. Select an answer to check yourself and review the rationale.
        </p>
      </section>

      <SectionHeading
        eyebrow="Question Bank"
        title="All Questions"
        description="Work through the full set or jump between topics. Answers include short explanations."
      />

      <QuestionList questions={questions} />
    </main>
  );
}
