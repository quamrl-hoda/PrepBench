import { dsaAreas } from "@/data/interview/roles";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type {
  InterviewDifficulty,
  InterviewQuestionKind,
  InterviewQuestionRecord,
  InterviewSnapshot,
} from "@/types/interview";

export type InterviewListQuery = {
  subject?: string;
  topic?: string;
  difficulty?: InterviewDifficulty;
  questionType?: InterviewQuestionKind;
  q?: string;
  dsaArea?: string;
};

export function publishedQuestions(snapshot: InterviewSnapshot): InterviewQuestionRecord[] {
  return snapshot.questions.filter((item) => item.status === "published");
}

export function subjectTitle(curriculum: CurriculumSnapshot, slug: string): string {
  if (slug === "hr") return "HR and behavioral";
  return curriculum.subjects.find((item) => item.slug === slug)?.title ?? slug;
}

export function listInterviewQuestions(snapshot: InterviewSnapshot, query: InterviewListQuery = {}) {
  const needle = query.q?.trim().toLowerCase();
  return publishedQuestions(snapshot)
    .filter((item) => (query.subject ? item.subjectSlug === query.subject : true))
    .filter((item) => (query.topic ? item.topicSlug === query.topic : true))
    .filter((item) => (query.difficulty ? item.difficulty === query.difficulty : true))
    .filter((item) => (query.questionType ? item.questionType === query.questionType : true))
    .filter((item) => (query.dsaArea ? item.dsaArea === query.dsaArea : true))
    .filter((item) => {
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.questionText.toLowerCase().includes(needle) ||
        item.tags.some((tag) => tag.includes(needle))
      );
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function interviewOutline(snapshot: InterviewSnapshot, curriculum: CurriculumSnapshot) {
  const questions = publishedQuestions(snapshot);
  const subjects = curriculum.subjects
    .filter((subject) => subject.status === "published")
    .map((subject) => ({
      slug: subject.slug,
      title: subject.title,
      categorySlug: subject.categorySlug,
      count: questions.filter((item) => item.subjectSlug === subject.slug).length,
    }));
  return {
    total: questions.length,
    hrCount: questions.filter((item) => item.subjectSlug === "hr").length,
    subjects,
    difficulties: ["beginner", "easy", "medium", "hard", "advanced"] as const,
    types: ["conceptual", "coding", "behavioral", "situational", "project", "scenario"] as const,
  };
}

export function questionsForRole(snapshot: InterviewSnapshot, roleSlug: string) {
  const role = snapshot.roles.find((item) => item.slug === roleSlug && item.status === "published");
  if (!role) return [];
  const bySlug = new Map(publishedQuestions(snapshot).map((item) => [item.slug, item]));
  return role.questionSlugs.map((slug) => bySlug.get(slug)).filter((item): item is InterviewQuestionRecord => Boolean(item));
}

export function selectMockQuestions(
  snapshot: InterviewSnapshot,
  input: { roleSlug?: string; kind: string; difficulty?: InterviewDifficulty; count: number },
) {
  let rows = publishedQuestions(snapshot);
  if (input.kind === "hr" || input.kind === "behavioral") {
    rows = rows.filter((item) => item.subjectSlug === "hr");
    if (input.kind === "behavioral") {
      rows = rows.filter((item) => item.questionType === "behavioral" || item.questionType === "situational");
    }
  } else if (input.kind === "dsa") {
    rows = rows.filter((item) => item.subjectSlug === "dsa");
  } else if (input.kind === "ai") {
    rows = rows.filter((item) => item.subjectSlug === "machine-learning" || item.subjectSlug === "generative-ai");
  } else if (input.kind === "technical") {
    rows = rows.filter((item) => item.subjectSlug !== "hr");
  }
  if (input.roleSlug) {
    const role = snapshot.roles.find((item) => item.slug === input.roleSlug);
    if (role && input.kind !== "hr" && input.kind !== "behavioral") {
      const allowed = new Set(role.questionSlugs);
      const matched = rows.filter((item) => allowed.has(item.slug));
      if (matched.length > 0) rows = matched;
    }
  }
  if (input.difficulty) rows = rows.filter((item) => item.difficulty === input.difficulty);
  return [...rows].sort((a, b) => a.slug.localeCompare(b.slug)).slice(0, input.count);
}

export { dsaAreas };
