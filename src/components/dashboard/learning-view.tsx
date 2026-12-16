"use client";

import Link from "next/link";

import { useDashboard } from "@/components/dashboard/dashboard-context";
import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { LearningProgressCard } from "@/components/dashboard/learning-progress-card";
import { SubjectProgressChart } from "@/components/dashboard/subject-progress-chart";
import { showPercent } from "@/components/dashboard/format";
import { dayKey } from "@/lib/dashboard/activity";

export function LearningView() {
  const { learning, openTopics, studied, week, bookmarks, feed, completed, timeZone } =
    useDashboard();
  const lessonWeek = week.map((day) => ({
    name: day.day.slice(5),
    value: feed.filter(
      (item) => item.kind === "lesson" && dayKey(item.at, timeZone) === day.day,
    ).length,
  }));
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-semibold">Learning</h1>
      <LearningProgressCard />
      <SubjectProgressChart />
      <section className="space-y-3 text-sm">
        <h2 className="font-heading text-lg font-semibold">Modules</h2>
        {learning.subjects.map((subject) => (
          <div key={subject.slug}>
            <h3 className="font-medium">
              {subject.title} · {showPercent(subject.percent)}
            </h3>
            <ul className="mt-1 space-y-1">
              {subject.modules.map((syllabusModule) => {
                const next = syllabusModule.topics.find(
                  (topic) => !completed.ids.includes(`${subject.slug}:${topic.slug}`),
                );
                return (
                  <li key={syllabusModule.slug}>
                    {syllabusModule.title}: {syllabusModule.done}/{syllabusModule.total}
                    {next ? (
                      <Link
                        className="ml-2 text-primary underline-offset-4 hover:underline"
                        href={`/learn/${subject.slug}/${next.slug}`}
                      >
                        Continue
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
      <DashboardBars
        label="Lessons marked complete on each of the last seven local days"
        items={lessonWeek}
      />
      <section className="text-sm">
        <h2 className="font-heading text-lg font-semibold">Most studied</h2>
        {studied.length === 0 ? (
          <p className="text-muted-foreground">
            No dated lesson completions yet. Older marks without a saved time stay in
            the totals.
          </p>
        ) : (
          <ul>
            {studied.map((subject) => (
              <li key={subject.slug}>
                {subject.title}: {subject.count}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="text-sm">
        <h2 className="font-heading text-lg font-semibold">Still open</h2>
        {openTopics.length === 0 ? (
          <p className="text-muted-foreground">
            No recently opened topic is waiting to be marked complete.
          </p>
        ) : (
          <ul>
            {openTopics.map((topic) => (
              <li key={topic.href}>
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  href={topic.href}
                >
                  {topic.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-sm text-muted-foreground">
        {bookmarks.bookmarks.length} lesson bookmarks.
      </p>
    </div>
  );
}
