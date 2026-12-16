"use client";

import Link from "next/link";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";

const labels = {
  lesson: "Lesson",
  exercise: "Exercise",
  mcq: "MCQ",
  quiz: "Quiz",
  interview: "Interview",
  roadmap: "Roadmap",
};

export function RecentActivityList() {
  const { feed } = useDashboard();
  if (feed.length === 0) {
    return (
      <DashboardEmptyState
        title="No activity recorded yet."
        href="/explore"
        action="Start learning"
      />
    );
  }
  return (
    <ul className="space-y-2 text-sm">
      {feed.slice(0, 12).map((item) => (
        <li key={item.id}>
          <span className="text-muted-foreground">{labels[item.kind]} · </span>
          <Link
            className="text-primary underline-offset-4 hover:underline"
            href={item.href}
          >
            {item.title}
          </Link>
          {item.detail ? (
            <span className="text-muted-foreground"> · {item.detail}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
