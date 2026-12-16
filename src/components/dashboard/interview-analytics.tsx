"use client";

import Link from "next/link";

import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import {
  labelKind,
  modelScore,
  revisionTopics,
  selfScore,
} from "@/lib/dashboard/analytics";

export function InterviewAnalytics() {
  const { interviews } = useDashboard();
  if (interviews.completed === 0) {
    return (
      <DashboardEmptyState
        title="No interviews completed yet. A session counts after you submit it."
        href="/interview/mock"
        action="Start a mock interview"
      />
    );
  }
  const topics = revisionTopics(interviews.sessions);
  const scores = interviews.sessions.map((session) => ({
    session,
    model: modelScore(session),
    self: selfScore(session),
  }));
  return (
    <section className="space-y-4 text-sm">
      <p>
        {interviews.completed} submitted mock interviews. {interviews.withModel} include
        model feedback. PrepBench does not invent a rule-based interview score.
      </p>
      <DashboardBars
        label="Submitted interviews by type"
        items={interviews.byKind.map((item) => ({
          name: labelKind(item.kind),
          value: item.count,
        }))}
      />
      <ul className="space-y-2">
        {scores.map(({ session, model, self }) => (
          <li key={session.id}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/interview/mock/${session.id}/result`}
            >
              {labelKind(session.kind)} · {session.submittedAt?.slice(0, 10)}
            </Link>
            <span className="text-muted-foreground">
              {model == null
                ? " · No complete model score"
                : ` · Model technical accuracy ${model}`}
              {self == null ? "" : ` · Self-assessment ${self}`}
            </span>
          </li>
        ))}
      </ul>
      {topics.length > 0 ? (
        <p>Model feedback asked you to revise: {topics.join(", ")}.</p>
      ) : (
        <p className="text-muted-foreground">No model revision list is saved yet.</p>
      )}
    </section>
  );
}
