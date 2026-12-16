"use client";

import Link from "next/link";

import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { percent } from "@/lib/dashboard/analytics";
import { showPercent } from "@/components/dashboard/format";

export function QuizHistory() {
  const { assessments } = useDashboard();
  if (assessments.quizzesCompleted === 0) {
    return (
      <DashboardEmptyState
        title="No quizzes completed yet."
        href="/practice/quizzes"
        action="Open quizzes"
      />
    );
  }
  return (
    <section className="space-y-3 text-sm">
      <p>
        Average {showPercent(assessments.quizAverage)}. Best{" "}
        {showPercent(assessments.quizBest)}. Scores are the marks saved at submission.
      </p>
      <DashboardBars
        label="Quiz scores"
        items={assessments.quizzes
          .slice(0, 8)
          .map((quiz) => ({
            name: quiz.title,
            value: percent(quiz.score, quiz.total) ?? 0,
          }))}
      />
      <ul className="space-y-1">
        {assessments.quizzes.map((quiz) => (
          <li key={quiz.id}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/practice/quiz/${quiz.slug}`}
            >
              {quiz.title}
            </Link>
            <span className="text-muted-foreground">
              {" "}
              · {quiz.score}/{quiz.total}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
