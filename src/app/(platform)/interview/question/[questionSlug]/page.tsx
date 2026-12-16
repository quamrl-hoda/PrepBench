import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InterviewQuestionDetail } from "@/components/interview/interview-question-detail";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { getInterviewSnapshot } from "@/data/interview";
import { readInterviewQuestion } from "@/services/interview";

type Props = { params: Promise<{ questionSlug: string }> };

export function generateStaticParams() {
  return getInterviewSnapshot().questions.map((question) => ({ questionSlug: question.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { questionSlug } = await params;
  const question = getInterviewSnapshot().questions.find((item) => item.slug === questionSlug);
  return { title: question?.title ?? "Interview question" };
}

async function QuestionBody({ params }: Props) {
  const { questionSlug } = await params;
  const question = await readInterviewQuestion(questionSlug);
  if (!question) notFound();
  return (
    <>
      <PageHeader
        eyebrow={question.subjectTitle}
        title={question.title}
        description={question.topicTitle ? `Related topic: ${question.topicTitle}` : "Published study notes."}
      />
      <Container className="space-y-6 py-8">
        <p className="text-sm">
          {question.subjectSlug === "hr" ? (
            <Link className="text-primary underline-offset-4 hover:underline" href="/interview/hr">Back to HR questions</Link>
          ) : (
            <Link className="text-primary underline-offset-4 hover:underline" href={`/interview/questions/${question.subjectSlug}`}>More {question.subjectTitle} questions</Link>
          )}
        </p>
        <InterviewQuestionDetail question={question} subjectTitle={question.subjectTitle} />
      </Container>
    </>
  );
}

export default function QuestionPage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading question…</Container>}>
        <QuestionBody {...props} />
      </Suspense>
    </main>
  );
}
