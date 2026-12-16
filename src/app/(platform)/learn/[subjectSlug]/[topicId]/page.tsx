import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  TopicLearningShell,
  type LearningTopicModel,
} from "@/components/learning/topic-learning-shell";
import { getCurriculumSnapshot } from "@/data/curriculum";
import {
  getAllTopicsForSubject,
  getSubjectBySlug,
  getSubjects,
  getTopicById,
} from "@/lib/content";
import { readTopic } from "@/services/curriculum";
import { topicStaticParams } from "@/services/curriculum-query";
import type { Subject, Topic } from "@/types/content";
import type { SyllabusModule, TopicDetail } from "@/types/curriculum";

type Props = { params: Promise<{ subjectSlug: string; topicId: string }> };

export function generateStaticParams() {
  const curriculum = topicStaticParams(getCurriculumSnapshot());
  const mock = getSubjects().flatMap((subject) =>
    getAllTopicsForSubject(subject).map((topic) => ({
      subjectSlug: subject.slug,
      topicId: topic.id,
    })),
  );
  return [...curriculum, ...mock];
}

export async function generateMetadata({ params }: Props) {
  const { subjectSlug, topicId } = await params;
  const bundled = getCurriculumSnapshot().topics.find(
    (topic) => topic.subjectSlug === subjectSlug && (topic.slug === topicId),
  );
  if (bundled) return { title: bundled.title };
  const subject = getSubjectBySlug(subjectSlug);
  const match = subject ? getTopicById(subject, topicId) : undefined;
  return { title: match?.topic.title ?? "Learn" };
}

function fromCurriculum(detail: TopicDetail): LearningTopicModel {
  return {
    subjectSlug: detail.subjectSlug,
    subjectTitle: detail.subjectTitle,
    moduleCount: detail.moduleCount,
    topicCount: detail.topicCount,
    overviewHref: `/learn/${detail.subjectSlug}`,
    modules: detail.modules,
    topicSlug: detail.topic.slug,
    topicTitle: detail.topic.title,
    moduleTitle: detail.moduleTitle,
    estimatedMinutes: detail.topic.estimatedMinutes,
    description: detail.topic.description,
    difficulty: detail.topic.difficulty,
    lesson: detail.lesson,
  };
}

function fromMock(subject: Subject, topic: Topic, moduleTitle: string): LearningTopicModel {
  const modules: SyllabusModule[] = subject.modules.map((module, moduleIndex) => ({
    id: module.id,
    slug: module.id,
    title: module.title,
    description: module.title,
    learningObjectives: [],
    order: moduleIndex + 1,
    topics: module.topics.map((item, topicIndex) => ({
      slug: item.id,
      title: item.title,
      description: item.summary,
      difficulty: subject.difficulty,
      estimatedMinutes: item.durationMinutes,
      learningObjectives: [],
      order: topicIndex + 1,
    })),
  }));
  const topicCount = modules.reduce((total, module) => total + module.topics.length, 0);

  return {
    subjectSlug: subject.slug,
    subjectTitle: subject.name,
    moduleCount: subject.moduleCount,
    topicCount,
    overviewHref: `/subjects/${subject.slug}`,
    modules,
    topicSlug: topic.id,
    topicTitle: topic.title,
    moduleTitle,
    estimatedMinutes: topic.durationMinutes,
    description: topic.summary,
    difficulty: subject.difficulty,
    lesson: null,
    plainContent: topic.content,
  };
}

function mockMatch(subjectSlug: string, topicId: string) {
  const subject = getSubjectBySlug(subjectSlug);
  if (!subject) return undefined;
  const direct = getTopicById(subject, topicId);
  if (direct) return { subject, topic: direct.topic, moduleTitle: direct.moduleTitle };
  for (const syllabusModule of subject.modules) {
    const topic = syllabusModule.topics.find((item) => item.slug === topicId);
    if (topic) return { subject, topic, moduleTitle: syllabusModule.title };
  }
  return undefined;
}

async function LearnTopicBody({ params }: { params: Promise<{ subjectSlug: string; topicId: string }> }) {
  const { subjectSlug, topicId } = await params;
  const curriculum = await readTopic(topicId, subjectSlug);
  if (curriculum.data && !("error" in curriculum.data)) {
    return <TopicLearningShell model={fromCurriculum(curriculum.data)} />;
  }

  const match = mockMatch(subjectSlug, topicId);
  if (!match) notFound();
  return <TopicLearningShell model={fromMock(match.subject, match.topic, match.moduleTitle)} />;
}

export default async function LearnTopicPage({ params }: Props) {
  const { subjectSlug, topicId } = await params;
  const bundled = getCurriculumSnapshot().topics.some(
    (topic) => topic.subjectSlug === subjectSlug && topic.slug === topicId,
  );
  if (!bundled && !mockMatch(subjectSlug, topicId)) notFound();

  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div className="p-12 text-sm text-muted-foreground">Loading lesson…</div>}>
        <LearnTopicBody params={params} />
      </Suspense>
    </main>
  );
}
