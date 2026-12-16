"use client";

import { RoadmapChecklist } from "@/components/roadmap/roadmap-checklist";
import { RoadmapResourceLink } from "@/components/roadmap/roadmap-resource-link";
import { RoadmapTopicList } from "@/components/roadmap/roadmap-topic-list";
import { Button } from "@/components/ui/button";
import type { RoadmapStageRecord } from "@/types/roadmap";

export function RoadmapStageCard({
  stage,
  done,
  onToggle,
  onStage,
  onVisit,
}: {
  stage: RoadmapStageRecord;
  done: string[];
  onToggle: (id: string) => void;
  onStage: (complete: boolean) => void;
  onVisit: () => void;
}) {
  const complete = stage.checklist.every((item) => done.includes(item.id));
  return (
    <article
      id={stage.slug}
      className="scroll-mt-24 space-y-3 rounded-xl border border-border p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-lg font-semibold">
          Stage {stage.order}. {stage.title}
        </h3>
        <p className="text-sm text-muted-foreground">
          About {stage.estimatedHours} hours
        </p>
      </div>
      <p className="text-sm">{stage.description}</p>
      <p className="text-sm">
        <span className="font-medium">Objectives. </span>
        {stage.objectives.join(" ")}
      </p>
      <p className="text-sm">
        <span className="font-medium">Skills. </span>
        {stage.skills.join(", ") || "None listed."}
      </p>
      <p className="text-sm">
        <span className="font-medium">Prerequisites. </span>
        {stage.prerequisites.join(", ") || "None."}
      </p>
      <div>
        <p className="text-sm font-medium">Topics</p>
        <RoadmapTopicList topics={stage.topics} />
      </div>
      <div className="text-sm">
        <p className="font-medium">PrepBench material</p>
        {stage.resources.length === 0 ? (
          <p className="text-muted-foreground">
            No published lesson, exercise, or question is linked for this stage.
          </p>
        ) : (
          <ul className="list-disc pl-5">
            {stage.resources.map((resource) => (
              <li key={`${resource.kind}-${resource.slug}`}>
                <RoadmapResourceLink resource={resource} />
              </li>
            ))}
          </ul>
        )}
      </div>
      {stage.tasks.length > 0 ? (
        <p className="text-sm">
          <span className="font-medium">Tasks. </span>
          {stage.tasks.join(" ")}
        </p>
      ) : null}
      <RoadmapChecklist items={stage.checklist} done={done} onToggle={onToggle} />
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" variant="outline" onClick={() => onStage(!complete)}>
          {complete ? "Undo stage" : "Mark stage complete"}
        </Button>
        <Button type="button" variant="ghost" onClick={onVisit}>
          Continue from here
        </Button>
      </div>
    </article>
  );
}
