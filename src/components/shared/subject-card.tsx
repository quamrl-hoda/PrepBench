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
import type { SubjectListItem } from "@/types/curriculum";

type SubjectCardProps = {
  subject: SubjectListItem;
  href?: string;
};

export function SubjectCard({ subject, href }: SubjectCardProps) {
  return (
    <Card className="flex h-full flex-col shadow-sm transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{subject.categoryName}</Badge>
          <Badge variant="outline" className="capitalize">
            {subject.difficulty}
          </Badge>
        </div>
        <CardTitle className="text-xl">{subject.title}</CardTitle>
        <CardDescription>{subject.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 text-sm text-muted-foreground">
        <p>
          {subject.moduleCount} modules · {subject.topicCount} topics · {subject.estimatedDuration}
        </p>
        {subject.hasCurriculum ? (
          <p>Structured syllabus available.</p>
        ) : (
          <p>Catalog entry. A full syllabus is not published for this subject yet.</p>
        )}
      </CardContent>
      <CardFooter>
        <Link
          href={href ?? `/learn/${subject.slug}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Explore <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}
