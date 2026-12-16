import Link from "next/link";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { difficultyClass, formatDifficulty } from "@/components/practice/labels";
import type { PublicExercise } from "@/types/practice";

export function ExerciseCard({
  exercise,
  solved = false,
  href,
}: {
  exercise: Pick<PublicExercise, "slug" | "title" | "difficulty" | "subjectTitle" | "topicTitle" | "categoryLabel">;
  solved?: boolean;
  href?: string;
}) {
  return (
    <Link href={href ?? `/practice/${exercise.slug}`} className="block h-full">
      <Card className="h-full transition-colors hover:bg-muted/40">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${difficultyClass[exercise.difficulty]}`}>
              {formatDifficulty(exercise.difficulty)}
            </span>
            {solved ? (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Solved</span>
            ) : null}
          </div>
          <CardTitle>{exercise.title}</CardTitle>
          <CardDescription>
            {exercise.subjectTitle} · {exercise.topicTitle}
            {exercise.categoryLabel.toLowerCase() === exercise.topicTitle.toLowerCase()
              ? ""
              : ` · ${exercise.categoryLabel}`}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
