"use client";

import { useSyncExternalStore } from "react";

import { QuizResult, type StoredAssessment } from "@/components/practice/quiz-result";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

export function ResultReader({ storageKey }: { storageKey: string }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => window.sessionStorage.getItem(storageKey) ?? "",
    () => "",
  );
  let assessment: StoredAssessment | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StoredAssessment;
      assessment = parsed && typeof parsed.score === "number" ? parsed : null;
    } catch {
      assessment = null;
    }
  }
  return <QuizResult assessment={assessment} />;
}
