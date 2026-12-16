"use client";

import Link from "next/link";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { showPercent } from "@/components/dashboard/format";

export function LearningProgressCard() {
  const { learning, openTopics, recent } = useDashboard();
  if (learning.completedTopics === 0 && recent.recent.length === 0) {
    return (
      <DashboardEmptyState
        title="No learning activity yet. Start your first lesson and your progress will appear here."
        href="/explore"
        action="Start a lesson"
      />
    );
  }
  return (
    <section className="space-y-3 rounded-xl border border-border p-4 text-sm">
      <h2 className="font-heading text-lg font-semibold">Learning</h2>
      <p>
        Overall completion {showPercent(learning.percent)} of published topics with
        lessons.
      </p>
      <p>
        {learning.completedTopics} {learning.completedTopics === 1 ? "topic" : "topics"} marked
        complete. {learning.subjectsStarted}{" "}
        {learning.subjectsStarted === 1 ? "subject" : "subjects"} started. {openTopics.length}{" "}
        recently opened {openTopics.length === 1 ? "topic is" : "topics are"} still unmarked.
      </p>
      <p className="text-muted-foreground">
        Time spent is not recorded. Opening a lesson does not mark it complete.
      </p>
      {recent.lastVisited ? (
        <p>
          <Link
            className="text-primary underline-offset-4 hover:underline"
            href={recent.lastVisited.href}
          >
            Continue {recent.lastVisited.title}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
