"use client";

import type { LessonQuestion } from "@/types/curriculum";

export function QuestionsPanel({ questions }: { questions: LessonQuestion[] }) {
  if (questions.length === 0) {
    return (
      <p className="max-w-2xl text-muted-foreground">
        No conceptual or interview questions are published for this topic yet. Scoring and coding challenges are not part of this lesson.
      </p>
    );
  }

  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Study questions with written answers. PrepBench does not score them here.
      </p>
      <ul className="space-y-3">
        {questions.map((question) => (
          <li key={question.prompt} className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {question.kind === "interview" ? "Interview" : "Conceptual"}
            </p>
            <p className="mt-1 font-medium">{question.prompt}</p>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium text-primary">Show written answer</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{question.answer}</p>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
