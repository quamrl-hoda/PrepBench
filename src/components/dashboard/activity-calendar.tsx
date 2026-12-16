"use client";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";

export function ActivityCalendar() {
  const { month, today, streaks, ready, feed } = useDashboard();
  if (!ready)
    return (
      <p className="text-sm text-muted-foreground">
        Activity uses this browser’s local date.
      </p>
    );
  if (feed.length === 0) {
    return (
      <DashboardEmptyState
        title="No activity recorded yet. Opening the site does not count as a study day."
        href="/explore"
        action="Start learning"
      />
    );
  }
  const max = Math.max(1, ...month.map((day) => day.count));
  return (
    <section className="space-y-3 text-sm">
      <p>
        Current streak {streaks.current} {streaks.current === 1 ? "day" : "days"}. Longest{" "}
        {streaks.longest} {streaks.longest === 1 ? "day" : "days"}. Active days{" "}
        {streaks.activeDays}. A day counts when a lesson, accepted exercise, submitted
        answer, quiz, interview, or roadmap stage was saved.
      </p>
      <div className="grid grid-cols-7 gap-1" aria-label="This month’s study activity">
        {month.map((day) => (
          <div
            key={day.day}
            title={`${day.day}: ${day.count}`}
            className="flex aspect-square items-center justify-center rounded-md text-[10px]"
            style={{
              background:
                day.count === 0
                  ? "var(--muted)"
                  : `color-mix(in srgb, var(--primary) ${Math.round((day.count / max) * 80 + 20)}%, transparent)`,
            }}
          >
            <span className={day.day === today ? "font-semibold underline" : "sr-only"}>
              {day.day.slice(-2)}
            </span>
            <span className="sr-only">{day.count} actions</span>
          </div>
        ))}
      </div>
    </section>
  );
}
