"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CareerRoadmapRecord } from "@/types/roadmap";

export function RoadmapOverview({
  roadmap,
  followed,
  bookmarked,
  onFollow,
  onBookmark,
  onReset,
}: {
  roadmap: CareerRoadmapRecord;
  followed: boolean;
  bookmarked: boolean;
  onFollow: () => void;
  onBookmark: () => void;
  onReset: () => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">
          {roadmap.difficulty}
        </Badge>
        <Badge variant="outline">{roadmap.category}</Badge>
        <Badge variant="outline">About {roadmap.estimatedHours} hours</Badge>
      </div>
      <p className="text-sm leading-6">{roadmap.overview}</p>
      <p className="text-sm">
        <span className="font-medium">Who it is for. </span>
        {roadmap.targetAudience}
      </p>
      <div className="text-sm">
        <p className="font-medium">Responsibilities</p>
        <ul className="list-disc pl-5">
          {roadmap.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="text-sm">
        <span className="font-medium">Prerequisites. </span>
        {roadmap.prerequisites.join(" ")}
      </p>
      <p className="text-sm">
        <span className="font-medium">Tools. </span>
        {roadmap.tools.join(", ")}
      </p>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" onClick={onFollow}>
          {followed ? "Unfollow" : "Follow roadmap"}
        </Button>
        <Button type="button" variant="outline" onClick={onBookmark}>
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
        <Button type="button" variant="ghost" onClick={onReset}>
          Reset progress
        </Button>
      </div>
    </section>
  );
}
