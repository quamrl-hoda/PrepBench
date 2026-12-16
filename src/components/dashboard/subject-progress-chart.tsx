"use client";

import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";

export function SubjectProgressChart() {
  const { learning } = useDashboard();
  if (learning.topics === 0) {
    return (
      <DashboardEmptyState
        title="No published lessons are available to chart."
        href="/explore"
        action="Explore subjects"
      />
    );
  }
  return (
    <DashboardBars
      label="Subject progress, marked topics out of published topics"
      items={learning.subjects.map((subject) => ({
        name: subject.title,
        value: subject.percent ?? 0,
        max: 100,
        display: `${subject.done}/${subject.total}`,
      }))}
    />
  );
}
