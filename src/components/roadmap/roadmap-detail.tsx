"use client";

import { useState } from "react";

import { RoadmapOverview } from "@/components/roadmap/roadmap-overview";
import { RoadmapProgress } from "@/components/roadmap/roadmap-progress";
import { RoadmapProjectCard } from "@/components/roadmap/roadmap-project-card";
import { RoadmapRecommendation } from "@/components/roadmap/roadmap-recommendation";
import { RoadmapStageCard } from "@/components/roadmap/roadmap-stage-card";
import { RoadmapTimeline } from "@/components/roadmap/roadmap-timeline";
import { useInterviewStore } from "@/hooks/use-interview-store";
import { useCompletedTopics } from "@/hooks/use-learning-store";
import { usePracticeStore } from "@/hooks/use-practice-store";
import { useRoadmapStore } from "@/hooks/use-roadmap-store";
import { recordActivity } from "@/lib/dashboard/activity-log";
import { completionStats, recommendNext } from "@/services/roadmap-query";
import type { CareerRoadmapRecord } from "@/types/roadmap";

export function RoadmapDetail({ roadmap }: { roadmap: CareerRoadmapRecord }) {
  const store = useRoadmapStore();
  const learning = useCompletedTopics();
  const practice = usePracticeStore();
  const interview = useInterviewStore();
  const checks = store.checks[roadmap.slug] ?? [];
  const doneProjects = store.projects[roadmap.slug] ?? [];
  const stats = completionStats(roadmap, checks, doneProjects);
  const recommendation = recommendNext(roadmap, checks, {
    lessons: learning.ids,
    exercises: practice.solved,
    questions: interview.completed,
  });
  const [note, setNote] = useState<string | null>(null);
  const savedNote = store.notes[roadmap.slug] ?? "";
  const continueSlug = store.lastStage[roadmap.slug] || stats.currentSlug;

  return (
    <div className="space-y-8">
      <RoadmapOverview
        roadmap={roadmap}
        followed={store.followed.includes(roadmap.slug)}
        bookmarked={store.bookmarks.includes(roadmap.slug)}
        onFollow={() => store.toggleFollow(roadmap.slug)}
        onBookmark={() => store.toggleBookmark(roadmap.slug)}
        onReset={() => {
          if (
            window.confirm(
              "Clear marked stages and projects for this roadmap on this browser? Notes stay.",
            )
          )
            store.resetRoadmap(roadmap.slug);
        }}
      />
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <RoadmapTimeline stages={roadmap.stages} />
        <div className="space-y-4">
          <RoadmapProgress
            percent={stats.percent}
            done={stats.done}
            total={stats.total}
            currentTitle={stats.currentTitle}
          />
          <p className="text-sm text-muted-foreground">
            Marks, bookmarks, and notes stay in this browser. They are not synchronized
            across devices.
          </p>
          <RoadmapRecommendation recommendation={recommendation} />
          <p className="text-sm">
            <a
              className="text-primary underline-offset-4 hover:underline"
              href={`#${continueSlug}`}
            >
              Continue at the last stage
            </a>
          </p>
        </div>
      </div>
      <div className="space-y-4">
        {roadmap.stages.map((stage) => (
          <RoadmapStageCard
            key={stage.slug}
            stage={stage}
            done={checks}
            onToggle={(id) => store.toggleCheck(roadmap.slug, id)}
            onStage={(complete) => {
              store.setStageChecks(
                roadmap.slug,
                stage.slug,
                stage.checklist.map((item) => item.id),
                complete,
              );
              if (complete) {
                recordActivity({
                  kind: "roadmap-stage",
                  ref: `${roadmap.slug}:${stage.slug}`,
                  title: `${roadmap.title}: ${stage.title}`,
                  href: `/roadmaps/${roadmap.slug}#${stage.slug}`,
                  at: new Date().toISOString(),
                });
              }
            }}
            onVisit={() => store.visitStage(roadmap.slug, stage.slug)}
          />
        ))}
      </div>
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">Projects</h2>
        <p className="text-sm text-muted-foreground">
          A project stays open until you mark it. PrepBench does not detect a
          repository.
        </p>
        <div className="grid gap-4">
          {roadmap.projects.map((project) => (
            <RoadmapProjectCard
              key={project.slug}
              project={project}
              done={doneProjects.includes(project.slug)}
              onToggle={() => {
                const marking = !doneProjects.includes(project.slug);
                store.toggleProject(roadmap.slug, project.slug);
                if (marking) {
                  recordActivity({
                    kind: "roadmap-project",
                    ref: `${roadmap.slug}:${project.slug}`,
                    title: project.name,
                    href: `/roadmaps/${roadmap.slug}`,
                    at: new Date().toISOString(),
                  });
                }
              }}
            />
          ))}
        </div>
      </section>
      <section className="grid gap-4 text-sm md:grid-cols-2">
        <div>
          <h2 className="font-heading text-lg font-semibold">Portfolio</h2>
          <ul className="mt-2 list-disc pl-5">
            {roadmap.portfolio.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-lg font-semibold">Readiness checklist</h2>
          <ul className="mt-2 list-disc pl-5">
            {roadmap.readiness.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-2 text-muted-foreground">
            Next: {roadmap.nextSteps.join(" ")}
          </p>
        </div>
      </section>
      <section className="print:hidden">
        <h2 className="font-heading text-lg font-semibold">Notes on this browser</h2>
        <textarea
          value={note ?? savedNote}
          onChange={(event) => setNote(event.target.value)}
          onBlur={() => store.saveNote(roadmap.slug, note ?? savedNote)}
          rows={5}
          className="mt-2 w-full rounded-xl border border-border bg-background p-3 text-sm"
          aria-label="Roadmap notes"
        />
      </section>
    </div>
  );
}
