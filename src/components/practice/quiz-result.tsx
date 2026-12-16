import Link from "next/link";

import { PerformanceChart } from "@/components/practice/performance-chart";
import { LinkButton } from "@/components/shared/link-button";
import type { GradeResult } from "@/types/practice";

export type StoredAssessment = {
  title: string;
  slug: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
  timeTakenSeconds: number | null;
  passingMarks?: number;
  passed?: boolean;
  topicPerformance: Array<{ topicSlug: string; topicTitle: string; correct: number; total: number }>;
  weakTopics: Array<{ topicSlug: string; topicTitle: string; correct: number; total: number }>;
  results: GradeResult[];
  retryHref: string;
};

export function QuizResult({ assessment }: { assessment: StoredAssessment | null }) {
  if (!assessment) {
    return (
      <p className="text-sm text-muted-foreground">
        There is no result for this attempt in this browser. Start the assessment again to record one.
      </p>
    );
  }
  const minutes = assessment.timeTakenSeconds == null ? null : Math.floor(assessment.timeTakenSeconds / 60);
  const seconds = assessment.timeTakenSeconds == null ? null : assessment.timeTakenSeconds % 60;
  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Score" value={`${assessment.score}/${assessment.totalMarks}`} />
        <Stat label="Correct" value={String(assessment.correctCount)} />
        <Stat label="Incorrect" value={String(assessment.incorrectCount)} />
        <Stat label="Accuracy" value={`${assessment.accuracy}%`} />
      </div>
      <p className="text-sm text-muted-foreground">
        {assessment.results.length} questions.
        {minutes != null && seconds != null ? ` Time on this browser: ${minutes}m ${seconds}s.` : " Time was not recorded."}
        {assessment.passed == null ? "" : assessment.passed ? " Passing mark reached." : " Passing mark not reached."}
      </p>
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Topic performance</h2>
        <PerformanceChart
          rows={assessment.topicPerformance.map((item) => ({
            label: item.topicTitle,
            correct: item.correct,
            total: item.total,
          }))}
        />
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Revision</h2>
        {assessment.weakTopics.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every topic in this attempt was answered correctly.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {assessment.weakTopics.map((topic) => (
              <li key={topic.topicSlug}>
                Revise {topic.topicTitle} ({topic.correct}/{topic.total} correct).
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Review</h2>
        {assessment.results.map((result, index) => (
          <div key={result.slug} className="space-y-2 rounded-xl border border-border p-4 text-sm">
            <p className="font-medium">
              {index + 1}. {result.correct ? "Correct" : "Incorrect"} · {result.topicTitle}
            </p>
            <p>{result.explanation}</p>
          </div>
        ))}
      </section>
      <LinkButton href={assessment.retryHref}>Retry</LinkButton>
      <p className="text-sm">
        <Link className="text-primary underline-offset-4 hover:underline" href="/practice">
          Back to practice
        </Link>
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl font-semibold">{value}</p>
    </div>
  );
}
