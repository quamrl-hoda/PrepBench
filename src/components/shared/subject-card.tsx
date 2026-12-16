import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Subject } from "@/types/content";

type SubjectCardProps = {
  subject: Subject;
};

export function SubjectCard({ subject }: SubjectCardProps) {
  return (
    <Card className="flex h-full flex-col shadow-sm transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          {subject.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
        <CardTitle className="text-xl">{subject.name}</CardTitle>
        <CardDescription>{subject.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="text-sm text-muted-foreground">
          {subject.moduleCount} modules · {subject.topicCount} topics ·{" "}
          <span className="capitalize">{subject.difficulty}</span>
        </p>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{subject.progressPercent}%</span>
          </div>
          <Progress value={subject.progressPercent} />
        </div>
      </CardContent>
      <CardFooter>
        <Link
          href={`/subjects/${subject.slug}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View subject <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}