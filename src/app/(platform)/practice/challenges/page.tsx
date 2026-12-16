import { Suspense } from "react";

import { PracticeDashboard } from "@/components/practice/practice-dashboard";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { challengeCategories } from "@/data/practice/exercises";
import { readPracticeHome } from "@/services/practice";

export const metadata = { title: "Coding challenges" };

async function ChallengeBody() {
  const home = await readPracticeHome();
  const allowed = new Set<string>(challengeCategories);
  const exercises = home.exercises.filter((exercise) => allowed.has(exercise.category) || exercise.difficulty !== "easy");
  const subjects = new Map<string, { slug: string; title: string; count: number }>();
  for (const exercise of exercises) {
    const current = subjects.get(exercise.subjectSlug) ?? {
      slug: exercise.subjectSlug,
      title: exercise.subjectTitle,
      count: 0,
    };
    current.count += 1;
    subjects.set(exercise.subjectSlug, current);
  }
  return (
    <Container className="py-8">
      <PracticeDashboard
        summary={{
          total: exercises.length,
          byDifficulty: {
            easy: exercises.filter((item) => item.difficulty === "easy").length,
            medium: exercises.filter((item) => item.difficulty === "medium").length,
            hard: exercises.filter((item) => item.difficulty === "hard").length,
          },
          subjects: [...subjects.values()],
          featured: exercises.filter((item) => item.featured).map((item) => item.slug),
        }}
        exercises={exercises}
      />
    </Container>
  );
}

export default function ChallengesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Challenges"
        title="Coding challenges"
        description="Arrays, stacks, hashing, search, and SQL writing. Solved status is stored in this browser."
      />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading challenges…</Container>}>
        <ChallengeBody />
      </Suspense>
    </main>
  );
}
