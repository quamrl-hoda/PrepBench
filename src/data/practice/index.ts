import { getCurriculumSnapshot } from "@/data/curriculum";
import { exercises, testCases } from "@/data/practice/exercises";
import { questions } from "@/data/practice/questions";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type { PracticeSnapshot, QuestionRecord, QuizRecord } from "@/types/practice";

const choiceTypes = new Set([
  "single",
  "multiple",
  "true_false",
  "predict_output",
  "find_error",
  "identify_code",
  "concept",
  "scenario",
]);

function marks(slugs: string[], bank: QuestionRecord[]): number {
  return slugs.reduce((total, slug) => total + (bank.find((item) => item.slug === slug)?.marks ?? 0), 0);
}

function bySubject(subjectSlug: string): string[] {
  return questions.filter((item) => item.subjectSlug === subjectSlug).map((item) => item.slug);
}

const pythonSlugs = bySubject("python");
const javaSlugs = bySubject("java");
const sqlSlugs = bySubject("sql");
const dsaSlugs = bySubject("dsa");
const placementSlugs = questions.filter((item) => item.tags.includes("placement")).map((item) => item.slug);

export const quizzes: QuizRecord[] = [
  {
    slug: "python-fundamentals",
    title: "Python fundamentals",
    description: "Variables, syntax, truthiness, and conversions from the Python question bank.",
    kind: "subject",
    subjectSlug: "python",
    topicSlugs: [...new Set(questions.filter((item) => item.subjectSlug === "python").map((item) => item.topicSlug))],
    questionSlugs: pythonSlugs,
    durationMinutes: 12,
    passingMarks: Math.ceil(marks(pythonSlugs, questions) * 0.6),
    status: "published",
  },
  {
    slug: "java-basics",
    title: "Java basics",
    description: "Compiling, types, and string equality.",
    kind: "subject",
    subjectSlug: "java",
    topicSlugs: [...new Set(questions.filter((item) => item.subjectSlug === "java").map((item) => item.topicSlug))],
    questionSlugs: javaSlugs,
    durationMinutes: 12,
    passingMarks: Math.ceil(marks(javaSlugs, questions) * 0.6),
    status: "published",
  },
  {
    slug: "sql-foundations",
    title: "SQL foundations",
    description: "NULL, projection, joins, and grouping.",
    kind: "subject",
    subjectSlug: "sql",
    topicSlugs: [...new Set(questions.filter((item) => item.subjectSlug === "sql").map((item) => item.topicSlug))],
    questionSlugs: sqlSlugs,
    durationMinutes: 12,
    passingMarks: Math.ceil(marks(sqlSlugs, questions) * 0.6),
    status: "published",
  },
  {
    slug: "dsa-foundations",
    title: "DSA foundations",
    description: "Arrays, complexity, stacks, queues, and binary search.",
    kind: "subject",
    subjectSlug: "dsa",
    topicSlugs: [...new Set(questions.filter((item) => item.subjectSlug === "dsa").map((item) => item.topicSlug))],
    questionSlugs: dsaSlugs,
    durationMinutes: 15,
    passingMarks: Math.ceil(marks(dsaSlugs, questions) * 0.6),
    status: "published",
  },
  {
    slug: "placement-warmup",
    title: "Placement warm-up",
    description: "A mixed set of questions tagged for placement practice.",
    kind: "intermediate",
    subjectSlug: "dsa",
    topicSlugs: [],
    questionSlugs: placementSlugs,
    durationMinutes: 15,
    passingMarks: Math.ceil(marks(placementSlugs, questions) * 0.6),
    status: "published",
  },
];

export function assertPracticeSnapshot(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot): void {
  const subjects = new Set(curriculum.subjects.map((item) => item.slug));
  const modules = new Set(curriculum.modules.map((item) => `${item.subjectSlug}:${item.slug}`));
  const topics = new Set(curriculum.topics.map((item) => `${item.subjectSlug}:${item.moduleSlug}:${item.slug}`));
  const exerciseSlugs = new Set<string>();
  for (const exercise of snapshot.exercises) {
    if (exerciseSlugs.has(exercise.slug)) throw new Error(`Duplicate exercise ${exercise.slug}`);
    exerciseSlugs.add(exercise.slug);
    if (!subjects.has(exercise.subjectSlug)) throw new Error(`Unknown subject ${exercise.subjectSlug}`);
    if (!modules.has(`${exercise.subjectSlug}:${exercise.moduleSlug}`)) {
      throw new Error(`Unknown module ${exercise.moduleSlug}`);
    }
    if (!topics.has(`${exercise.subjectSlug}:${exercise.moduleSlug}:${exercise.topicSlug}`)) {
      throw new Error(`Unknown topic ${exercise.subjectSlug}/${exercise.topicSlug}`);
    }
  }

  const seenCases = new Set<string>();
  for (const testCase of snapshot.testCases) {
    if (!exerciseSlugs.has(testCase.exerciseSlug)) throw new Error(`Orphan test ${testCase.exerciseSlug}`);
    const key = `${testCase.exerciseSlug}:${testCase.order}`;
    if (seenCases.has(key)) throw new Error(`Duplicate test order ${key}`);
    seenCases.add(key);
  }

  const questionSlugs = new Set<string>();
  for (const question of snapshot.questions) {
    if (questionSlugs.has(question.slug)) throw new Error(`Duplicate question ${question.slug}`);
    questionSlugs.add(question.slug);
    if (!topics.has(`${question.subjectSlug}:${question.moduleSlug}:${question.topicSlug}`)) {
      throw new Error(`Unknown question topic ${question.subjectSlug}/${question.topicSlug}`);
    }
    if (question.answerKey.length === 0) throw new Error(`Missing answer ${question.slug}`);
    if (choiceTypes.has(question.questionType)) {
      const optionIds = new Set(question.options.map((option) => option.id));
      if (optionIds.size !== question.options.length) throw new Error(`Duplicate options ${question.slug}`);
      for (const key of question.answerKey) {
        if (!optionIds.has(key)) throw new Error(`Answer ${key} missing on ${question.slug}`);
      }
      if (question.questionType === "multiple" && question.answerKey.length < 2) {
        throw new Error(`Multiple question ${question.slug} needs two answers`);
      }
      if (question.questionType !== "multiple" && question.answerKey.length !== 1) {
        throw new Error(`Question ${question.slug} needs one answer`);
      }
    }
  }

  const quizSlugs = new Set<string>();
  for (const quiz of snapshot.quizzes) {
    if (quizSlugs.has(quiz.slug)) throw new Error(`Duplicate quiz ${quiz.slug}`);
    quizSlugs.add(quiz.slug);
    if (quiz.questionSlugs.length === 0) throw new Error(`Empty quiz ${quiz.slug}`);
    for (const slug of quiz.questionSlugs) {
      if (!questionSlugs.has(slug)) throw new Error(`Quiz ${quiz.slug} missing ${slug}`);
    }
  }
}

let cached: PracticeSnapshot | null = null;

export function getPracticeSnapshot(): PracticeSnapshot {
  if (cached) return cached;
  const snapshot = { exercises, testCases, questions, quizzes };
  assertPracticeSnapshot(snapshot, getCurriculumSnapshot());
  cached = snapshot;
  return snapshot;
}
