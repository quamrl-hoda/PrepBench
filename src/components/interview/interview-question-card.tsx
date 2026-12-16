import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function InterviewQuestionCard({
  slug,
  title,
  subjectTitle,
  difficulty,
  questionType,
  topicTitle,
}: {
  slug: string;
  title: string;
  subjectTitle: string;
  difficulty: string;
  questionType: string;
  topicTitle?: string;
}) {
  return (
    <Link href={`/interview/question/${slug}`} className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <Card className="h-full shadow-sm transition-colors hover:bg-muted/40">
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">{difficulty}</Badge>
            <Badge variant="outline" className="capitalize">{questionType}</Badge>
          </div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription>
            {subjectTitle}
            {topicTitle ? ` · ${topicTitle}` : ""}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
