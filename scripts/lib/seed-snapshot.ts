import { getCurriculumSnapshot } from "../../src/data/curriculum";
import { connectToDatabase } from "../../src/lib/db/mongoose";
import { CategoryModel } from "../../src/models/category";
import { LessonModel } from "../../src/models/lesson";
import { ModuleModel } from "../../src/models/module";
import { SubjectModel } from "../../src/models/subject";
import { TopicModel } from "../../src/models/topic";
import type { CurriculumSnapshot } from "../../src/types/curriculum";

function omit<T extends object, K extends keyof T>(value: T, key: K): Omit<T, K> {
  const copy = { ...value };
  delete copy[key];
  return copy;
}

export type SeedScope = {
  categories?: boolean;
  subjectRecords?: boolean;
  syllabusSlugs?: string[];
};

export async function seedCurriculum(scope: SeedScope = {}): Promise<void> {
  const snapshot = getCurriculumSnapshot();
  await connectToDatabase();

  if (scope.categories !== false && (scope.categories || scope.subjectRecords || scope.syllabusSlugs)) {
    for (const category of snapshot.categories) {
      await CategoryModel.findOneAndUpdate(
        { slug: category.slug },
        { $set: category },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
    }
  }

  const subjectSlugs = new Set<string>();
  if (scope.subjectRecords) {
    for (const subject of snapshot.subjects) subjectSlugs.add(subject.slug);
  }
  for (const slug of scope.syllabusSlugs ?? []) subjectSlugs.add(slug);
  if (subjectSlugs.size === 0) return;

  const categories = await CategoryModel.find().lean();
  const categoryIdBySlug = new Map(categories.map((category) => [category.slug, category._id]));

  for (const subject of snapshot.subjects.filter((item) => subjectSlugs.has(item.slug))) {
    const categoryId = categoryIdBySlug.get(subject.categorySlug);
    if (!categoryId) {
      throw new Error(`Category ${subject.categorySlug} is missing. Seed categories first.`);
    }
    const fields = omit(subject, "categorySlug");
    await SubjectModel.findOneAndUpdate(
      { slug: subject.slug },
      { $set: { ...fields, categoryId } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
  }

  if (!scope.syllabusSlugs?.length) return;
  await seedSyllabus(snapshot, new Set(scope.syllabusSlugs));
}

async function seedSyllabus(snapshot: CurriculumSnapshot, subjectSlugs: Set<string>): Promise<void> {
  const subjects = await SubjectModel.find({ slug: { $in: [...subjectSlugs] } }).lean();
  const subjectIdBySlug = new Map(subjects.map((subject) => [subject.slug, subject._id]));

  for (const syllabusModule of snapshot.modules.filter((item) => subjectSlugs.has(item.subjectSlug))) {
    const subjectId = subjectIdBySlug.get(syllabusModule.subjectSlug);
    if (!subjectId) throw new Error(`Subject ${syllabusModule.subjectSlug} was not seeded.`);
    const fields = omit(syllabusModule, "subjectSlug");
    await ModuleModel.findOneAndUpdate(
      { subjectId, slug: syllabusModule.slug },
      { $set: { ...fields, subjectId } },
      { upsert: true },
    );
  }

  const modules = await ModuleModel.find({
    subjectId: { $in: [...subjectIdBySlug.values()] },
  }).lean();
  const moduleIdByKey = new Map(
    modules.map((row) => {
      const subjectSlug = [...subjectIdBySlug.entries()].find(([, id]) => String(id) === String(row.subjectId))?.[0];
      return [`${subjectSlug}:${row.slug}`, row._id];
    }),
  );

  for (const topic of snapshot.topics.filter((item) => subjectSlugs.has(item.subjectSlug))) {
    const subjectId = subjectIdBySlug.get(topic.subjectSlug);
    const moduleId = moduleIdByKey.get(`${topic.subjectSlug}:${topic.moduleSlug}`);
    if (!subjectId || !moduleId) {
      throw new Error(`Topic ${topic.subjectSlug}/${topic.slug} is missing a parent.`);
    }
    const fields = omit(omit(topic, "subjectSlug"), "moduleSlug");
    await TopicModel.findOneAndUpdate(
      { subjectId, slug: topic.slug },
      { $set: { ...fields, subjectId, moduleId } },
      { upsert: true },
    );
  }

  const topics = await TopicModel.find({
    subjectId: { $in: [...subjectIdBySlug.values()] },
  }).lean();
  const topicIdByKey = new Map(
    topics.map((topic) => {
      const subjectSlug = [...subjectIdBySlug.entries()].find(([, id]) => String(id) === String(topic.subjectId))?.[0];
      return [`${subjectSlug}:${topic.slug}`, topic._id];
    }),
  );

  for (const lesson of snapshot.lessons.filter((item) => subjectSlugs.has(item.subjectSlug))) {
    const topicId = topicIdByKey.get(`${lesson.subjectSlug}:${lesson.topicSlug}`);
    if (!topicId) throw new Error(`Lesson ${lesson.subjectSlug}/${lesson.topicSlug} is missing a topic.`);
    const fields = omit(omit(lesson, "subjectSlug"), "topicSlug");
    await LessonModel.findOneAndUpdate(
      { topicId },
      { $set: { ...fields, topicId } },
      { upsert: true },
    );
  }
}

export async function seedNamedSubject(slug: string): Promise<void> {
  await seedCurriculum({ categories: true, syllabusSlugs: [slug] });
}
