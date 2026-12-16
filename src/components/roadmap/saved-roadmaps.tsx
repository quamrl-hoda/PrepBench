"use client";

import Link from "next/link";

import { completionStats } from "@/services/roadmap-query";
import { useRoadmapStore } from "@/hooks/use-roadmap-store";
import type { CareerRoadmapRecord } from "@/types/roadmap";

export function SavedRoadmaps({ roadmaps }: { roadmaps: CareerRoadmapRecord[] }) {
  const store = useRoadmapStore();
  const followed = roadmaps.filter((item) => store.followed.includes(item.slug));
  const saved = roadmaps.filter((item) => store.bookmarks.includes(item.slug));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-border p-4 text-sm">
        <h2 className="font-heading text-lg font-semibold">Followed</h2>
        {followed.length === 0 ? (
          <p className="mt-2 text-muted-foreground">
            You are not following a roadmap on this browser.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {followed.map((roadmap) => {
              const stats = completionStats(
                roadmap,
                store.checks[roadmap.slug] ?? [],
                store.projects[roadmap.slug] ?? [],
              );
              return (
                <li key={roadmap.slug}>
                  <Link
                    className="text-primary underline-offset-4 hover:underline"
                    href={`/roadmaps/${roadmap.slug}`}
                  >
                    {roadmap.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {stats.currentTitle} · {stats.percent}%
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="rounded-xl border border-border p-4 text-sm">
        <h2 className="font-heading text-lg font-semibold">Bookmarked</h2>
        {saved.length === 0 ? (
          <p className="mt-2 text-muted-foreground">
            No bookmarked roadmap on this browser.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {saved.map((roadmap) => (
              <li key={roadmap.slug}>
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  href={`/roadmaps/${roadmap.slug}`}
                >
                  {roadmap.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
