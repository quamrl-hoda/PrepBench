import { getCurriculumSnapshot } from "@/data/curriculum";
import { getPracticeSnapshot } from "@/data/practice";
import { interviewCategories } from "@/data/interview/categories";
import { interviewQuestions } from "@/data/interview/questions";
import { interviewRoles } from "@/data/interview/roles";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type { InterviewSnapshot } from "@/types/interview";
import type { PracticeSnapshot } from "@/types/practice";

export function assertInterviewSnapshot(
  snapshot: InterviewSnapshot,
  curriculum: CurriculumSnapshot,
  practice: PracticeSnapshot,
): void {
  const subjects = new Set(curriculum.subjects.map((item) => item.slug));
  const topics = new Set(curriculum.topics.map((item) => `${item.subjectSlug}:${item.slug}`));
  const exercises = new Set(practice.exercises.map((item) => item.slug));
  const slugs = new Set<string>();
  for (const question of snapshot.questions) {
    if (slugs.has(question.slug)) throw new Error(`Duplicate interview question ${question.slug}`);
    slugs.add(question.slug);
    if (question.subjectSlug !== "hr" && !subjects.has(question.subjectSlug)) {
      throw new Error(`Unknown interview subject ${question.subjectSlug}`);
    }
    if (question.topicSlug && question.subjectSlug !== "hr") {
      if (!topics.has(`${question.subjectSlug}:${question.topicSlug}`)) {
        throw new Error(`Unknown topic ${question.subjectSlug}/${question.topicSlug}`);
      }
    }
    if (question.exerciseSlug && !exercises.has(question.exerciseSlug)) {
      throw new Error(`Unknown exercise ${question.exerciseSlug}`);
    }
    if (!question.answer.trim()) throw new Error(`Missing answer ${question.slug}`);
  }
  const roleSlugs = new Set<string>();
  for (const role of snapshot.roles) {
    if (roleSlugs.has(role.slug)) throw new Error(`Duplicate role ${role.slug}`);
    roleSlugs.add(role.slug);
    for (const subjectSlug of role.subjectSlugs) {
      if (!subjects.has(subjectSlug)) throw new Error(`Role ${role.slug} unknown subject ${subjectSlug}`);
    }
    for (const questionSlug of role.questionSlugs) {
      if (!slugs.has(questionSlug)) throw new Error(`Role ${role.slug} missing ${questionSlug}`);
    }
    for (const exerciseSlug of role.exerciseSlugs) {
      if (!exercises.has(exerciseSlug)) throw new Error(`Role ${role.slug} unknown exercise ${exerciseSlug}`);
    }
  }
}

let cached: InterviewSnapshot | null = null;

export function getInterviewSnapshot(): InterviewSnapshot {
  if (cached) return cached;
  const snapshot = { categories: interviewCategories, roles: interviewRoles, questions: interviewQuestions };
  assertInterviewSnapshot(snapshot, getCurriculumSnapshot(), getPracticeSnapshot());
  cached = snapshot;
  return snapshot;
}
