"use client";

import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { showPercent } from "@/components/dashboard/format";

export function MCQAnalytics() {
  const { assessments } = useDashboard();
  if (assessments.attempted === 0) {
    return (
      <DashboardEmptyState
        title="No MCQs attempted yet. Blank answers are not counted."
        href="/practice/mcq"
        action="Try MCQs"
      />
    );
  }
  return (
    <section className="space-y-4 text-sm">
      <p>
        {assessments.correct} correct and {assessments.incorrect} incorrect out of{" "}
        {assessments.attempted} submitted answers. Accuracy{" "}
        {showPercent(assessments.accuracy)}.
      </p>
      <DashboardBars
        label="Correct and incorrect answers"
        items={[
          { name: "Correct", value: assessments.correct },
          { name: "Incorrect", value: assessments.incorrect },
        ]}
      />
      <DashboardBars
        label="Accuracy by difficulty, submitted answers only"
        items={assessments.difficulty.map((item) => ({
          name: item.level,
          value: item.accuracy ?? 0,
        }))}
      />
      <DashboardBars
        label="Accuracy by topic"
        items={assessments.topics.map((topic) => ({
          name: topic.title,
          value: topic.accuracy ?? 0,
        }))}
      />
      {assessments.weakTopics.length > 0 ? (
        <p>
          Topics under 60% with at least two answers:{" "}
          {assessments.weakTopics.map((topic) => topic.title).join(", ")}.
        </p>
      ) : (
        <p className="text-muted-foreground">
          No topic has two or more submitted answers below 60% yet.
        </p>
      )}
    </section>
  );
}
