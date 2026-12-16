import { resourceHref } from "@/services/roadmap-query";
import type { RoadmapResource } from "@/types/roadmap";

export function RoadmapResourceLink({ resource }: { resource: RoadmapResource }) {
  return (
    <a
      className="text-primary underline-offset-4 hover:underline"
      href={resourceHref(resource)}
    >
      {resource.label}
    </a>
  );
}
