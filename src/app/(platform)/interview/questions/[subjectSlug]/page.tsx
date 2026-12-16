import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InterviewQuestionCard } from "@/components/interview/interview-question-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { getCurriculumSnapshot } from "@/data/curriculum";
import { readInterviewQuestions } from "@/services/interview";

type Props = { params: Promise<{ subjectSlug: string }>; searchParams: Promise<{ topic?: string; difficulty?: string }> };

export function generateStaticParams() {
  return getCurriculumSnapshot().subjects.map((subject) => ({ subjectSlug: subject.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { subjectSlug } = await params;
  const subject = getCurriculumSnapshot().subjects.find((item) => item.slug === subjectSlug);
  return { title: subject ? `${subject.title} interviews` : "Interview questions" };
}

async function SubjectBody({ params, searchParams }: Props) {
  const { subjectSlug } = await params;
  const subject = getCurriculumSnapshot().subjects.find((item) => item.slug === subjectSlug && item.status === "published");
  if (!subject) notFound();
  const { topic, difficulty } = await searchParams;
  const all = await readInterviewQuestions({ subject: subjectSlug });
  const selectedDifficulty = difficulty === "beginner" || difficulty === "easy" || difficulty === "medium" || difficulty === "hard" || difficulty === "advanced" ? difficulty : undefined;
  const questions = all.filter((item) => (topic ? item.topicSlug === topic : true)).filter((item) => (selectedDifficulty ? item.difficulty === selectedDifficulty : true));
  const topics = [...new Map(all.filter((item) => item.topicSlug).map((item) => [item.topicSlug, item.topicTitle ?? item.topicSlug])).entries()];
  return (
    <>
      <PageHeader
        eyebrow={subject.title}
        title={`${subject.title} interview questions`}
        description={all.length === 0 ? "No interview questions are published for this subject yet. The learning path is still available." : `${questions.length} shown.`}
      />
      <Container className="space-y-6 py-8">
        <p className="text-sm">
          <Link className="text-primary underline-offset-4 hover:underline" href={`/learn/${subject.slug}`}>Open the learning path</Link>
        </p>
        {topics.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <Link href={`/interview/questions/${subject.slug}`} className="rounded-full border border-border px-3 py-1 text-sm">All topics</Link>
            {topics.map(([slug, title]) => (
              <Link key={slug} href={`/interview/questions/${subject.slug}?topic=${slug}`} className="rounded-full border border-border px-3 py-1 text-sm">{title}</Link>
            ))}
          </div>
        ) : null}
        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{all.length === 0 ? "The question bank starts with foundational subjects. This subject is in the catalog without interview questions yet." : "No published question matches this filter."}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {questions.map((question) => <li key={question.slug}><InterviewQuestionCard {...question} /></li>)}
          </ul>
        )}
      </Container>
    </>
  );
}

export default function SubjectQuestionsPage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading questions…</Container>}>
        <SubjectBody {...props} />
      </Suspense>
    </main>
  );
}
