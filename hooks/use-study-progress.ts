"use client";

import { useCallback, useMemo, useState } from "react";

import {
  appendResult,
  computeProgress,
  readProgress,
  readResults,
  StudyProgress,
  StudyResultInput,
  writeProgress,
} from "@/lib/progress-storage";

export function useStudyProgress(deckIds: string[]) {
  const [progress, setProgress] = useState<Record<string, StudyProgress>>(() =>
    readProgress(),
  );
  const [resultsCount, setResultsCount] = useState(() => readResults().length);

  const recordResult = useCallback((result: StudyResultInput) => {
    const updatedResults = appendResult(result);
    const nextProgress = computeProgress(updatedResults);
    writeProgress(nextProgress);
    setProgress(nextProgress);
    setResultsCount(updatedResults.length);
  }, []);

  const deckProgress = useMemo(() => {
    return deckIds.map((deckId) => progress[deckId] ?? null);
  }, [deckIds, progress]);

  return {
    progress,
    deckProgress,
    resultsCount,
    recordResult,
  };
}
