import { subjects } from "@/data/mock/subjects";
import type { Subject, Topic } from "@/types/content";

export function getSubjects(): Subject[] {
  return subjects;
}

export function getSubjectBySlug(slug: string): Subject | undefined {
  return subjects.find((s) => s.slug === slug);
}

export function getAllTopicsForSubject(subject: Subject): Topic[] {
  return subject.modules.flatMap((m) => m.topics);
}

export function getTopicById(
  subject: Subject,
  topicId: string,
): { topic: Topic; moduleTitle: string } | undefined {
  for (const mod of subject.modules) {
    const topic = mod.topics.find((t) => t.id === topicId);
    if (topic) {
      return { topic, moduleTitle: mod.title };
    }
  }
  return undefined;
}

export function getAdjacentTopics(
  subject: Subject,
  topicId: string,
): { prev?: Topic; next?: Topic } {
  const flat = getAllTopicsForSubject(subject);
  const index = flat.findIndex((t) => t.id === topicId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index < flat.length - 1 ? flat[index + 1] : undefined,
  };
}

export function getDefaultTopicId(subject: Subject): string {
  return getAllTopicsForSubject(subject)[0]?.id ?? "";
}