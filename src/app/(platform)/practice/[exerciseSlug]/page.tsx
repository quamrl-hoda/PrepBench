import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ExerciseWorkspace } from "@/components/practice/exercise-workspace";
import { Container } from "@/components/shared/container";
import { getPracticeSnapshot } from "@/data/practice";
import { readExercise } from "@/services/practice";

type Props = { params: Promise<{ exerciseSlug: string }> };

export function generateStaticParams() {
  return getPracticeSnapshot().exercises.map((exercise) => ({ exerciseSlug: exercise.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { exerciseSlug } = await params;
  const exercise = getPracticeSnapshot().exercises.find((item) => item.slug === exerciseSlug);
  return { title: exercise?.title ?? "Exercise" };
}

async function ExerciseBody({ params }: { params: Promise<{ exerciseSlug: string }> }) {
  const { exerciseSlug } = await params;
  const exercise = await readExercise(exerciseSlug);
  if (!exercise) notFound();
  return (
    <Container className="py-8">
      <ExerciseWorkspace exercise={exercise} />
    </Container>
  );
}

export default function ExercisePage({ params }: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading exercise…</Container>}>
        <ExerciseBody params={params} />
      </Suspense>
    </main>
  );
}
