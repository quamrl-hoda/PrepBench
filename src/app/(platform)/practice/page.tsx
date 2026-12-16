import { Suspense } from "react";

import { PracticeDashboard } from "@/components/practice/practice-dashboard";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readPracticeHome } from "@/services/practice";

export const metadata = { title: "Practice" };

async function PracticeBody() {
  const home = await readPracticeHome();
  return (
    <Container className="py-8">
      <PracticeDashboard summary={home.summary} exercises={home.exercises} />
    </Container>
  );
}

export default function PracticePage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Practice"
        title="Practice"
        description="Solve exercises, answer questions, and take quizzes. Scores come from your attempts on this browser."
      />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading practice…</Container>}>
        <PracticeBody />
      </Suspense>
    </main>
  );
}
