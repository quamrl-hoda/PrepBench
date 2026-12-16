"use client";

import Link from "next/link";

import { RoadmapRecommendation } from "@/components/roadmap/roadmap-recommendation";
import { useInterviewStore } from "@/hooks/use-interview-store";
import { useCompletedTopics } from "@/hooks/use-learning-store";
import { usePracticeStore } from "@/hooks/use-practice-store";
import { useRoadmapStore } from "@/hooks/use-roadmap-store";
import { completionStats, recommendNext } from "@/services/roadmap-query";
import type { CareerRoadmapRecord } from "@/types/roadmap";

export function RoadmapDashboardPanel({
  roadmaps,
}: {
  roadmaps: CareerRoadmapRecord[];
}) {
  const store = useRoadmapStore();
  const learning = useCompletedTopics();
  const practice = usePracticeStore();
  const interview = useInterviewStore();
  const followed = roadmaps.filter((item) => store.followed.includes(item.slug));
  const current =
    roadmaps.find(
      (item) => item.slug === store.lastRoadmap && store.followed.includes(item.slug),
    ) ?? followed[0];
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-xl font-semibold">Career roadmaps</h2>
      <p className="text-sm text-muted-foreground">
        Followed paths and the next step come from this browser. They are not a
        placement score.
      </p>
      {followed.length === 0 ? (
        <p className="text-sm">
          <Link
            className="text-primary underline-offset-4 hover:underline"
            href="/roadmaps"
          >
            Choose a roadmap
          </Link>
        </p>
      ) : (
        <ul className="space-y-2 text-sm">
          {followed.map((roadmap) => {
            const stats = completionStats(
              roadmap,
              store.checks[roadmap.slug] ?? [],
              store.projects[roadmap.slug] ?? [],
            );
            const projects = store.projects[roadmap.slug]?.length ?? 0;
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
                  · {stats.currentTitle} · {stats.percent}% · {projects} projects marked
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {current ? (
        <RoadmapRecommendation
          recommendation={recommendNext(current, store.checks[current.slug] ?? [], {
            lessons: learning.ids,
            exercises: practice.solved,
            questions: interview.completed,
          })}
        />
      ) : null}
    </section>
  );
}
