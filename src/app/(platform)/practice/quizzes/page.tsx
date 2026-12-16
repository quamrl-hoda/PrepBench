import Link from "next/link";
import { Suspense } from "react";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readQuizzes } from "@/services/practice";

export const metadata = { title: "Quizzes" };

async function QuizList() {
  const quizzes = await readQuizzes();
  return (
    <Container className="grid gap-3 py-8 sm:grid-cols-2">
      {quizzes.map((quiz) => (
        <Link key={quiz.slug} href={`/practice/quiz/${quiz.slug}`} className="rounded-xl border border-border p-4 hover:bg-muted/40">
          <p className="text-xs uppercase tracking-wide text-primary">{quiz.kind}</p>
          <h2 className="mt-1 font-heading text-lg font-semibold">{quiz.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{quiz.description}</p>
          <p className="mt-3 text-sm">
            {quiz.questionCount} questions · {quiz.totalMarks} marks
            {quiz.durationMinutes ? ` · ${quiz.durationMinutes} min` : ""}
          </p>
        </Link>
      ))}
    </Container>
  );
}

export default function QuizzesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Quizzes" title="Quizzes" description="Topic and subject quizzes scored on the server. No account is required." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading quizzes…</Container>}>
        <QuizList />
      </Suspense>
    </main>
  );
}
