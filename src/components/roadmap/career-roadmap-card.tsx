import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CareerRoadmapRecord } from "@/types/roadmap";

export function CareerRoadmapCard({ roadmap }: { roadmap: CareerRoadmapRecord }) {
  return (
    <Link
      href={`/roadmaps/${roadmap.slug}`}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      <Card className="h-full shadow-sm transition-colors hover:bg-muted/40">
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">
              {roadmap.difficulty}
            </Badge>
            {roadmap.beginnerFriendly ? (
              <Badge variant="outline">Beginner-friendly</Badge>
            ) : null}
          </div>
          <CardTitle className="text-lg">{roadmap.title}</CardTitle>
          <CardDescription>{roadmap.description}</CardDescription>
          <p className="text-sm text-muted-foreground">
            About {roadmap.estimatedHours} hours of planned study. {roadmap.category}.
          </p>
          <ul className="flex flex-wrap gap-2">
            {roadmap.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="outline">{skill}</Badge>
              </li>
            ))}
          </ul>
        </CardHeader>
      </Card>
    </Link>
  );
}
