import type { SyllabusModule } from "@/types/curriculum";

export type FlatTopic = {
  slug: string;
  title: string;
  moduleSlug: string;
  moduleTitle: string;
};

export function completionId(subjectSlug: string, topicSlug: string): string {
  return `${subjectSlug}:${topicSlug}`;
}

export function flattenTopics(modules: SyllabusModule[]): FlatTopic[] {
  return modules.flatMap((module) =>
    module.topics.map((topic) => ({
      slug: topic.slug,
      title: topic.title,
      moduleSlug: module.slug,
      moduleTitle: module.title,
    })),
  );
}

export function topicNeighbors(topics: FlatTopic[], slug: string) {
  const index = topics.findIndex((topic) => topic.slug === slug);
  return {
    index,
    previous: index > 0 ? topics[index - 1] : null,
    next: index >= 0 && index < topics.length - 1 ? topics[index + 1] : null,
    isFirst: index === 0,
    isLast: index >= 0 && index === topics.length - 1,
  };
}

export function completionStats(subjectSlug: string, topicSlugs: string[], completed: Iterable<string>) {
  const doneIds = completed instanceof Set ? completed : new Set(completed);
  const total = topicSlugs.length;
  const done = topicSlugs.filter((slug) => doneIds.has(completionId(subjectSlug, slug))).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { done, total, percent };
}

export function moduleCompletion(
  subjectSlug: string,
  topicSlugs: string[],
  completed: Iterable<string>,
) {
  const stats = completionStats(subjectSlug, topicSlugs, completed);
  return { ...stats, complete: stats.total > 0 && stats.done === stats.total };
}
