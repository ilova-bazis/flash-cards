export interface StudyResult {
  cardId: string;
  deckId: string;
  mode: "flash" | "quiz" | "cram";
  grade?: "again" | "hard" | "good" | "easy";
  completedAt: number;
}

export interface StudyProgress {
  deckId: string;
  totalStudied: number;
  correct: number;
  streak: number;
  lastStudiedAt: number | null;
}

const STORAGE_KEY = "flashcards:study-progress";
const RESULTS_KEY = "flashcards:study-results";

export function readProgress(): Record<string, StudyProgress> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, StudyProgress>;
  } catch {
    return {};
  }
}

export function writeProgress(progress: Record<string, StudyProgress>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore write errors
  }
}

export type StudyResultInput = Omit<StudyResult, "completedAt"> & {
  completedAt?: number;
};

export function appendResult(result: StudyResultInput): StudyResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RESULTS_KEY);
    const existing = raw ? (JSON.parse(raw) as StudyResult[]) : [];
    const entry: StudyResult = {
      ...result,
      completedAt: result.completedAt ?? Date.now(),
    };
    existing.push(entry);
    window.localStorage.setItem(RESULTS_KEY, JSON.stringify(existing));
    return existing;
  } catch {
    // ignore write errors
    return [];
  }
}

export function readResults(): StudyResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RESULTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StudyResult[];
  } catch {
    return [];
  }
}

export function computeProgress(results: StudyResult[]): Record<string, StudyProgress> {
  const progressMap = new Map<string, StudyProgress>();

  for (const result of results) {
    const existing = progressMap.get(result.deckId) ?? {
      deckId: result.deckId,
      totalStudied: 0,
      correct: 0,
      streak: 0,
      lastStudiedAt: null,
    };

    existing.totalStudied += 1;
    if (result.grade === "good" || result.grade === "easy") {
      existing.correct += 1;
      existing.streak += 1;
    } else if (result.grade === "again" || result.grade === "hard") {
      existing.streak = 0;
    }
    existing.lastStudiedAt = result.completedAt;

    progressMap.set(result.deckId, existing);
  }

  return Object.fromEntries(Array.from(progressMap.entries()));
}
