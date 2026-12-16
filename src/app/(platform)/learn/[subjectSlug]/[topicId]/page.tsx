import { notFound } from "next/navigation";
import { Suspense } from "react";

import { TopicLearningShell } from "@/components/learning/topic-learning-shell";
import {
  getAllTopicsForSubject,
  getSubjectBySlug,
  getTopicById,
  getSubjects,
} from "@/lib/content";

type Props = { params: Promise<{ subjectSlug: string; topicId: string }> };

export function generateStaticParams() {
  return getSubjects().flatMap((subject) =>
    getAllTopicsForSubject(subject).map((topic) => ({
      subjectSlug: subject.slug,
      topicId: topic.id,
    })),
  );
}

export async function generateMetadata({ params }: Props) {
  const { subjectSlug, topicId } = await params;
  const subject = getSubjectBySlug(subjectSlug);
  const match = subject ? getTopicById(subject, topicId) : undefined;
  return { title: match?.topic.title ?? "Learn" };
}

async function LearnTopicContent({
  subjectSlug,
  topicId,
}: {
  subjectSlug: string;
  topicId: string;
}) {
  const subject = getSubjectBySlug(subjectSlug);
  if (!subject) notFound();

  const match = getTopicById(subject, topicId);
  if (!match) notFound();

  return (
    <TopicLearningShell
      subject={subject}
      topic={match.topic}
      moduleTitle={match.moduleTitle}
    />
  );
}

async function LearnTopicLoader({
  params,
}: {
  params: Promise<{ subjectSlug: string; topicId: string }>;
}) {
  const { subjectSlug, topicId } = await params;
  return (
    <LearnTopicContent subjectSlug={subjectSlug} topicId={topicId} />
  );
}

function LearnTopicFallback() {
  return (
    <div className="flex flex-1 items-center justify-center p-12 text-muted-foreground">
      Loading lesson…
    </div>
  );
}

export default function LearnTopicPage({ params }: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<LearnTopicFallback />}>
        <LearnTopicLoader params={params} />
      </Suspense>
    </main>
  );
}