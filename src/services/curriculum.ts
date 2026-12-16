import { getMongoUri } from "@/config/env";
import { getCurriculumSnapshot } from "@/data/curriculum";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CategoryModel } from "@/models/category";
import { LessonModel } from "@/models/lesson";
import { ModuleModel } from "@/models/module";
import { SubjectModel } from "@/models/subject";
import { TopicModel } from "@/models/topic";
import {
  getCategory,
  getSubject,
  getTopic,
  listCategories,
  listModules,
  listSubjects,
  listTopicsForModule,
} from "@/services/curriculum-query";
import type {
  CurriculumSnapshot,
  CurriculumSourceName,
  SubjectQuery,
} from "@/types/curriculum";

export type CurriculumBundle = {
  source: CurriculumSourceName;
  snapshot: CurriculumSnapshot;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value as Record<string, unknown>;
}

async function loadDatabaseSnapshot(): Promise<CurriculumSnapshot> {
  await connectToDatabase();
  const categories = await CategoryModel.find().lean();
  const subjects = await SubjectModel.find().lean();
  const modules = await ModuleModel.find().lean();
  const topics = await TopicModel.find().lean();
  const lessons = await LessonModel.find().lean();

  const categorySlugById = new Map(
    categories.map((category) => [String(category._id), category.slug]),
  );
  const subjectSlugById = new Map(subjects.map((subject) => [String(subject._id), subject.slug]));
  const moduleSlugById = new Map(modules.map((module) => [String(module._id), module.slug]));
  const topicKeyById = new Map(
    topics.map((topic) => [
      String(topic._id),
      {
        subjectSlug: subjectSlugById.get(String(topic.subjectId)) ?? "",
        topicSlug: topic.slug,
      },
    ]),
  );

  return {
    categories: categories.map((category) => ({
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      thumbnail: category.thumbnail ?? "",
      order: category.order,
      status: category.status,
    })),
    subjects: subjects.map((subject) => ({
      title: subject.title,
      slug: subject.slug,
      description: subject.description,
      categorySlug: categorySlugById.get(String(subject.categoryId)) ?? "",
      difficulty: subject.difficulty,
      estimatedDuration: subject.estimatedDuration,
      prerequisites: subject.prerequisites ?? [],
      skills: subject.skills ?? [],
      learningObjectives: subject.learningObjectives ?? [],
      thumbnail: subject.thumbnail ?? "",
      tags: subject.tags ?? [],
      status: subject.status,
      order: subject.order,
    })),
    modules: modules.map((module) => ({
      subjectSlug: subjectSlugById.get(String(module.subjectId)) ?? "",
      title: module.title,
      slug: module.slug,
      description: module.description,
      learningObjectives: module.learningObjectives ?? [],
      order: module.order,
      status: module.status,
    })),
    topics: topics.map((topic) => ({
      subjectSlug: subjectSlugById.get(String(topic.subjectId)) ?? "",
      moduleSlug: moduleSlugById.get(String(topic.moduleId)) ?? "",
      title: topic.title,
      slug: topic.slug,
      description: topic.description,
      difficulty: topic.difficulty,
      estimatedMinutes: topic.estimatedMinutes,
      learningObjectives: topic.learningObjectives ?? [],
      order: topic.order,
      status: topic.status,
    })),
    lessons: lessons.flatMap((lesson) => {
      const key = topicKeyById.get(String(lesson.topicId));
      if (!key?.subjectSlug) return [];
      const record = asRecord(lesson);
      return [
        {
          subjectSlug: key.subjectSlug,
          topicSlug: key.topicSlug,
          introduction: String(record.introduction ?? ""),
          theorySections: (record.theorySections as CurriculumSnapshot["lessons"][number]["theorySections"]) ?? [],
          codeExamples: (record.codeExamples as CurriculumSnapshot["lessons"][number]["codeExamples"]) ?? [],
          realWorldExamples:
            (record.realWorldExamples as CurriculumSnapshot["lessons"][number]["realWorldExamples"]) ?? [],
          keyTakeaways: (record.keyTakeaways as string[]) ?? [],
        },
      ];
    }),
  };
}

export async function loadCurriculum(): Promise<CurriculumBundle> {
  if (getMongoUri()) {
    try {
      const snapshot = await loadDatabaseSnapshot();
      if (snapshot.subjects.some((subject) => subject.status === "published")) {
        return { source: "database", snapshot };
      }
    } catch (error) {
      console.error(
        "Curriculum database could not be read. Serving the bundled catalog.",
        error instanceof Error ? error.message : "unknown error",
      );
    }
  }

  return { source: "bundled", snapshot: getCurriculumSnapshot() };
}

export async function readCategories() {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: listCategories(bundle.snapshot) };
}

export async function readCategory(slug: string) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: getCategory(bundle.snapshot, slug) };
}

export async function readSubjects(query: SubjectQuery) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, ...listSubjects(bundle.snapshot, query) };
}

export async function readSubject(slug: string) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: getSubject(bundle.snapshot, slug) };
}

export async function readModules(subjectSlug: string) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: listModules(bundle.snapshot, subjectSlug) };
}

export async function readModuleTopics(moduleId: string) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: listTopicsForModule(bundle.snapshot, moduleId) };
}

export async function readTopic(topicSlug: string, subjectSlug?: string) {
  const bundle = await loadCurriculum();
  return { source: bundle.source, data: getTopic(bundle.snapshot, topicSlug, subjectSlug) };
}
