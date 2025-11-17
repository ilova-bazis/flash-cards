import { readFile, stat } from "fs/promises";
import path from "path";

export interface Question {
  id: string;
  prompt: string;
  options: Array<{ label: string; text: string }>;
  correctOption: string;
  explanation: string;
}

type CachedQuestions = {
  questions: Question[];
  mtimeMs: number;
};

const QUESTIONS_PATH = path.join(process.cwd(), "app/deck/questions.csv");

let cache: CachedQuestions | null = null;

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function splitCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"' && line[i + 1] === '"') {
      current += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function parseQuestions(content: string): Question[] {
  const [headerLine, ...rows] = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (!headerLine) return [];

  const questions: Question[] = [];

  rows.forEach((row, index) => {
    const cells = splitCsvLine(row);
    if (cells.length < 7) return;

    const [prompt, optionA, optionB, optionC, optionD, correct, explanation] =
      cells;

    const options = [optionA, optionB, optionC, optionD].map((text, idx) => ({
      label: String.fromCharCode(65 + idx),
      text: text.replace(/^"|"$/g, ""),
    }));

    questions.push({
      id: `q-${index}-${slugify(prompt)}`,
      prompt: prompt.replace(/^"|"$/g, ""),
      options,
      correctOption: (correct ?? "").replace(/"/g, "").toUpperCase(),
      explanation: (explanation ?? "").replace(/^"|"$/g, ""),
    });
  });

  return questions;
}

export async function loadQuestionBank(): Promise<Question[]> {
  const stats = await stat(QUESTIONS_PATH);
  if (cache && cache.mtimeMs === stats.mtimeMs) {
    return cache.questions;
  }

  const content = await readFile(QUESTIONS_PATH, "utf8");
  const questions = parseQuestions(content);
  cache = {
    questions,
    mtimeMs: stats.mtimeMs,
  };

  return questions;
}
