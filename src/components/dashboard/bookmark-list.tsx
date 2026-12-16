"use client";

import Link from "next/link";
import { useState } from "react";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { useDashboard } from "@/components/dashboard/dashboard-context";

type Kind = "lesson" | "exercise" | "question" | "interview" | "roadmap";
type Filter = "all" | Kind;
type Row = { id: string; title: string; href: string; kind: Kind; remove: () => void };

export function BookmarkList() {
  const { bookmarks, practice, interview, roadmap, catalog } = useDashboard();
  const [filter, setFilter] = useState<Filter>("all");
  const lessons: Row[] = bookmarks.bookmarks.map((item) => ({
    id: item.id,
    title: item.title,
    href: item.href,
    kind: "lesson",
    remove: () => bookmarks.remove(item.id),
  }));
  const practiceRows: Row[] = [];
  for (const slug of practice.bookmarks) {
    const exercise = catalog.exercises.find((item) => item.slug === slug);
    if (exercise) {
      practiceRows.push({
        id: slug,
        title: exercise.title,
        href: `/practice/${slug}`,
        kind: "exercise",
        remove: () => practice.toggleBookmark(slug),
      });
      continue;
    }
    const question = catalog.questions.find((item) => item.slug === slug);
    if (question)
      practiceRows.push({
        id: slug,
        title: question.title,
        href: "/practice/mcq",
        kind: "question",
        remove: () => practice.toggleBookmark(slug),
      });
  }
  const interviews: Row[] = interview.bookmarks.flatMap((slug) => {
    const question = catalog.interviewQuestions.find((item) => item.slug === slug);
    return question
      ? [
          {
            id: slug,
            title: question.title,
            href: `/interview/question/${slug}`,
            kind: "interview" as const,
            remove: () => interview.toggleBookmark(slug),
          },
        ]
      : [];
  });
  const roads: Row[] = roadmap.bookmarks.flatMap((slug) => {
    const item = catalog.roadmaps.find((roadmap) => roadmap.slug === slug);
    return item
      ? [
          {
            id: slug,
            title: item.title,
            href: `/roadmaps/${slug}`,
            kind: "roadmap" as const,
            remove: () => roadmap.toggleBookmark(slug),
          },
        ]
      : [];
  });
  const rows = [...lessons, ...practiceRows, ...interviews, ...roads].filter(
    (row) => filter === "all" || row.kind === filter,
  );
  return (
    <section className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        {(
          ["all", "lesson", "exercise", "question", "interview", "roadmap"] as const
        ).map((kind) => (
          <button
            key={kind}
            type="button"
            className={
              filter === kind
                ? "rounded-full bg-primary px-3 py-1 text-primary-foreground"
                : "rounded-full border border-border px-3 py-1"
            }
            onClick={() => setFilter(kind)}
          >
            {kind}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <DashboardEmptyState
          title="No bookmarks yet."
          href="/explore"
          action="Find something to save"
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li
              key={`${row.kind}:${row.id}`}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <Link
                className="text-primary underline-offset-4 hover:underline"
                href={row.href}
              >
                {row.title}
              </Link>
              <button
                type="button"
                className="text-muted-foreground underline-offset-4 hover:underline"
                onClick={row.remove}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
