import { notFound } from "next/navigation";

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

export default async function LearnTopicPage({ params }: Props) {
  const { subjectSlug, topicId } = await params;
  const subject = getSubjectBySlug(subjectSlug);
  if (!subject) notFound();

  const match = getTopicById(subject, topicId);
  if (!match) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <TopicLearningShell
        subject={subject}
        topic={match.topic}
        moduleTitle={match.moduleTitle}
      />
    </div>
  );
}