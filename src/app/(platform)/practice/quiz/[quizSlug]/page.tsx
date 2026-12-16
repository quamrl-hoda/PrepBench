import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AssessmentPlayer } from "@/components/practice/assessment-player";
import { Container } from "@/components/shared/container";
import { getPracticeSnapshot } from "@/data/practice";
import { readQuiz } from "@/services/practice";

type Props = { params: Promise<{ quizSlug: string }> };

export function generateStaticParams() {
  return getPracticeSnapshot().quizzes.map((quiz) => ({ quizSlug: quiz.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { quizSlug } = await params;
  const quiz = getPracticeSnapshot().quizzes.find((item) => item.slug === quizSlug);
  return { title: quiz?.title ?? "Quiz" };
}

async function QuizBody({ params }: { params: Promise<{ quizSlug: string }> }) {
  const { quizSlug } = await params;
  const quiz = await readQuiz(quizSlug);
  if (!quiz) notFound();
  return (
    <Container className="py-8">
      <AssessmentPlayer
        title={quiz.title}
        questions={quiz.questions}
        timed={quiz.durationMinutes != null}
        durationSeconds={quiz.durationMinutes == null ? null : quiz.durationMinutes * 60}
        submitAllUrl={`/api/practice/quizzes/${quiz.slug}/submit`}
        resultStorageKey={`prepbench.practice.quizResult.${quiz.slug}`}
        resultHref={`/practice/quiz/${quiz.slug}/result`}
        retryHref={`/practice/quiz/${quiz.slug}`}
        passingMarks={quiz.passingMarks}
        historySlug={quiz.slug}
      />
    </Container>
  );
}

export default function QuizPage({ params }: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading quiz…</Container>}>
        <QuizBody params={params} />
      </Suspense>
    </main>
  );
}
