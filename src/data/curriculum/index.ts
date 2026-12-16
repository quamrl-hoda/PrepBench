import { categories, subjects } from "@/data/curriculum/catalog";
import { dsaSyllabus } from "@/data/curriculum/dsa";
import { javaSyllabus } from "@/data/curriculum/java";
import { foundationLessons } from "@/data/curriculum/lessons";
import { pythonSyllabus } from "@/data/curriculum/python";
import { sqlSyllabus } from "@/data/curriculum/sql";
import type { CurriculumSnapshot } from "@/types/curriculum";
import { curriculumSnapshotSchema } from "@/validations/curriculum";

const syllabi = [pythonSyllabus, javaSyllabus, sqlSyllabus, dsaSyllabus];

export function getCurriculumSnapshot(): CurriculumSnapshot {
  const lessons = syllabi.flatMap((syllabus) => syllabus.lessons).map((lesson) => {
    const full = foundationLessons[`${lesson.subjectSlug}:${lesson.topicSlug}`];
    if (!full) return lesson;
    return { ...full, subjectSlug: lesson.subjectSlug, topicSlug: lesson.topicSlug };
  });

  for (const key of Object.keys(foundationLessons)) {
    if (!lessons.some((lesson) => `${lesson.subjectSlug}:${lesson.topicSlug}` === key)) {
      throw new Error(`Foundation lesson ${key} does not match a topic`);
    }
  }

  const snapshot = {
    categories,
    subjects,
    modules: syllabi.flatMap((syllabus) => syllabus.modules),
    topics: syllabi.flatMap((syllabus) => syllabus.topics),
    lessons,
  };

  const parsed = curriculumSnapshotSchema.safeParse(snapshot);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Curriculum snapshot is invalid: ${issue?.path.join(".")} ${issue?.message}`);
  }

  const data = parsed.data as CurriculumSnapshot;
  assertUnique(data);
  return data;
}

function assertUnique(snapshot: CurriculumSnapshot): void {
  const categorySlugs = new Set(snapshot.categories.map((item) => item.slug));
  const subjectSlugs = new Set<string>();

  for (const subject of snapshot.subjects) {
    if (!categorySlugs.has(subject.categorySlug)) {
      throw new Error(`Subject ${subject.slug} references unknown category ${subject.categorySlug}`);
    }
    if (subjectSlugs.has(subject.slug)) {
      throw new Error(`Duplicate subject slug ${subject.slug}`);
    }
    subjectSlugs.add(subject.slug);
  }

  const moduleKeys = new Set<string>();
  for (const syllabusModule of snapshot.modules) {
    if (!subjectSlugs.has(syllabusModule.subjectSlug)) {
      throw new Error(
        `Module ${syllabusModule.slug} references unknown subject ${syllabusModule.subjectSlug}`,
      );
    }
    const key = `${syllabusModule.subjectSlug}:${syllabusModule.slug}`;
    if (moduleKeys.has(key)) throw new Error(`Duplicate module slug ${key}`);
    moduleKeys.add(key);
  }

  const topicKeys = new Set<string>();
  for (const topic of snapshot.topics) {
    if (!moduleKeys.has(`${topic.subjectSlug}:${topic.moduleSlug}`)) {
      throw new Error(`Topic ${topic.slug} references unknown module ${topic.moduleSlug}`);
    }
    const key = `${topic.subjectSlug}:${topic.slug}`;
    if (topicKeys.has(key)) throw new Error(`Duplicate topic slug ${key}`);
    topicKeys.add(key);
  }

  const lessonKeys = new Set<string>();
  for (const lesson of snapshot.lessons) {
    const key = `${lesson.subjectSlug}:${lesson.topicSlug}`;
    if (!topicKeys.has(key)) {
      throw new Error(`Lesson references unknown topic ${key}`);
    }
    if (lessonKeys.has(key)) throw new Error(`Duplicate lesson ${key}`);
    lessonKeys.add(key);
  }
}
