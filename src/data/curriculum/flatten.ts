import type {
  CurriculumSnapshot,
  LessonBody,
  ModuleRecord,
  TopicRecord,
  LessonRecord,
  Difficulty,
} from "@/types/curriculum";

export type TopicSeed = {
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
  lesson: LessonBody;
};

export type ModuleSeed = {
  title: string;
  slug: string;
  description: string;
  learningObjectives: string[];
  topics: TopicSeed[];
};

export function flattenSyllabus(
  subjectSlug: string,
  seeds: ModuleSeed[],
): Pick<CurriculumSnapshot, "modules" | "topics" | "lessons"> {
  const modules: ModuleRecord[] = [];
  const topics: TopicRecord[] = [];
  const lessons: LessonRecord[] = [];

  seeds.forEach((moduleSeed, moduleIndex) => {
    modules.push({
      subjectSlug,
      title: moduleSeed.title,
      slug: moduleSeed.slug,
      description: moduleSeed.description,
      learningObjectives: moduleSeed.learningObjectives,
      order: moduleIndex + 1,
      status: "published",
    });

    moduleSeed.topics.forEach((topicSeed, topicIndex) => {
      topics.push({
        subjectSlug,
        moduleSlug: moduleSeed.slug,
        title: topicSeed.title,
        slug: topicSeed.slug,
        description: topicSeed.description,
        difficulty: topicSeed.difficulty,
        estimatedMinutes: topicSeed.estimatedMinutes,
        learningObjectives: topicSeed.learningObjectives,
        order: topicIndex + 1,
        status: "published",
      });
      lessons.push({
        subjectSlug,
        topicSlug: topicSeed.slug,
        ...topicSeed.lesson,
      });
    });
  });

  return { modules, topics, lessons };
}
