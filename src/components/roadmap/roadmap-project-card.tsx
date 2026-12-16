"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RoadmapProject } from "@/types/roadmap";

export function RoadmapProjectCard({
  project,
  done,
  onToggle,
}: {
  project: RoadmapProject;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="space-y-2 rounded-xl border border-border p-4 text-sm">
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">
          {project.level}
        </Badge>
        {done ? <Badge variant="outline">Marked complete on this browser</Badge> : null}
      </div>
      <h3 className="font-heading text-lg font-semibold">{project.name}</h3>
      <p>{project.description}</p>
      <p>
        <span className="font-medium">Problem. </span>
        {project.problem}
      </p>
      <p>
        <span className="font-medium">Outcome. </span>
        {project.outcome}
      </p>
      <p>Technologies: {project.technologies.join(", ")}</p>
      <p>Prerequisites: {project.prerequisites.join(", ")}</p>
      <div>
        <p className="font-medium">Features</p>
        <ul className="list-disc pl-5">
          {project.features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-medium">Steps</p>
        <ol className="list-decimal pl-5">
          {project.steps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>
      <p>Optional: {project.extensions.join(" ")}</p>
      <Button type="button" variant={done ? "secondary" : "outline"} onClick={onToggle}>
        {done ? "Undo project" : "Mark project complete"}
      </Button>
    </article>
  );
}
