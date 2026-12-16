"use client";

import Link from "next/link";

import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { showPercent } from "@/components/dashboard/format";

export function PracticeAnalytics() {
  const { practiceStats, practice } = useDashboard();
  if (practiceStats.solved === 0 && practiceStats.attempted === 0) {
    return (
      <DashboardEmptyState
        title="No coding problems solved yet. An accepted submission is what counts as solved."
        href="/practice"
        action="Open practice"
      />
    );
  }
  const submissions = practiceStats.submissions.slice(0, 8);
  return (
    <section className="space-y-4 text-sm">
      <p>
        {practiceStats.solved} unique problems accepted out of {practiceStats.available}
        . {practiceStats.attempted} have a saved submission. Failed submissions are not
        counted as solved.
      </p>
      <p>Last language on this browser: {practice.language || "not chosen"}.</p>
      <DashboardBars
        label="Accepted problems by difficulty"
        items={[
          { name: "Easy", value: practiceStats.byDifficulty.easy },
          { name: "Medium", value: practiceStats.byDifficulty.medium },
          { name: "Hard", value: practiceStats.byDifficulty.hard },
        ]}
      />
      <DashboardBars
        label="Accepted problems by subject"
        items={practiceStats.bySubject.map((subject) => ({
          name: subject.title,
          value: subject.solved,
          max: subject.total,
        }))}
      />
      <div>
        <h3 className="font-medium">Recent submissions</h3>
        {submissions.length === 0 ? (
          <p className="text-muted-foreground">No submission is saved yet.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {submissions.map((item) => (
              <li key={item.id}>
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  href={`/practice/${item.slug}`}
                >
                  {item.title}
                </Link>
                <span className="text-muted-foreground">
                  {" "}
                  · {item.accepted === false ? "Not accepted" : "Accepted"} ·{" "}
                  {showPercent(item.accuracy)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {practiceStats.unsolved[0] ? (
        <p>
          Next unsolved:{" "}
          <Link
            className="text-primary underline-offset-4 hover:underline"
            href={`/practice/${practiceStats.unsolved[0].slug}`}
          >
            {practiceStats.unsolved[0].title}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
