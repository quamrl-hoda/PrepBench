"use client";

import Link from "next/link";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { showPercent } from "@/components/dashboard/format";

export function CareerProgressCard() {
  const { roads } = useDashboard();
  if (roads.length === 0) {
    return (
      <DashboardEmptyState
        title="No career roadmaps followed yet."
        href="/roadmaps"
        action="Browse roadmaps"
      />
    );
  }
  return (
    <section className="space-y-2 text-sm">
      <ul className="space-y-2">
        {roads.map(({ roadmap, stats, stageSlug, projectsDone }) => (
          <li key={roadmap.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/roadmaps/${roadmap.slug}#${stageSlug}`}
            >
              {roadmap.title}
            </Link>
            <span className="text-muted-foreground">
              {" "}
              · {stats.currentTitle} · {showPercent(stats.percent)} · {projectsDone}{" "}
              projects marked
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
