import { practiceLanguages } from "@/data/practice/languages";
import { exerciseCategoryLabels } from "@/data/practice/exercises";
import { outputsMatch } from "@/lib/output-compare";
import { gradeQuestion, scoreGrade, type SubmittedAnswer } from "@/lib/grade-answer";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type {
  ExerciseRunReport,
  ExecutionVerdict,
  PracticeMode,
  PracticeSnapshot,
  PublicExercise,
  PublicQuestion,
  QuestionDifficulty,
  TestRunResult,
} from "@/types/practice";

const executableIds = practiceLanguages.filter((language) => language.executable).map((language) => language.id);

function titleOf(curriculum: CurriculumSnapshot, subjectSlug: string, topicSlug: string) {
  return {
    subjectTitle: curriculum.subjects.find((item) => item.slug === subjectSlug)?.title ?? subjectSlug,
    topicTitle:
      curriculum.topics.find((item) => item.subjectSlug === subjectSlug && item.slug === topicSlug)?.title ??
      topicSlug,
  };
}

export function toPublicExercise(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot, slug: string): PublicExercise | null {
  const exercise = snapshot.exercises.find((item) => item.slug === slug && item.status === "published");
  if (!exercise) return null;
  const titles = titleOf(curriculum, exercise.subjectSlug, exercise.topicSlug);
  const samples = snapshot.testCases
    .filter((item) => item.exerciseSlug === slug && item.enabled && !item.isHidden)
    .sort((a, b) => a.order - b.order)
    .map((item) => ({ order: item.order, input: item.input, expectedOutput: item.expectedOutput }));
  const languages = Object.keys(exercise.starterCode);
  return {
    slug: exercise.slug,
    title: exercise.title,
    description: exercise.description,
    category: exercise.category,
    categoryLabel: exerciseCategoryLabels[exercise.category] ?? exercise.category,
    subjectSlug: exercise.subjectSlug,
    subjectTitle: titles.subjectTitle,
    moduleSlug: exercise.moduleSlug,
    topicSlug: exercise.topicSlug,
    topicTitle: titles.topicTitle,
    difficulty: exercise.difficulty,
    inputFormat: exercise.inputFormat,
    outputFormat: exercise.outputFormat,
    constraints: exercise.constraints,
    starterCode: exercise.starterCode,
    examples: exercise.examples,
    hints: exercise.hints,
    expectedComplexity: exercise.expectedComplexity,
    timeLimitMs: exercise.timeLimitMs,
    memoryLimitKb: exercise.memoryLimitKb,
    featured: exercise.featured,
    sampleTests: samples,
    languages: languages.length > 0 ? languages : executableIds,
    scored: languages.some((language) => executableIds.includes(language)),
  };
}

export type ExerciseListQuery = {
  q?: string;
  difficulty?: "easy" | "medium" | "hard";
  subject?: string;
  category?: string;
};

export function listPublicExercises(
  snapshot: PracticeSnapshot,
  curriculum: CurriculumSnapshot,
  query: ExerciseListQuery = {},
) {
  const needle = query.q?.trim().toLowerCase();
  return snapshot.exercises
    .filter((item) => item.status === "published")
    .filter((item) => (query.difficulty ? item.difficulty === query.difficulty : true))
    .filter((item) => (query.subject ? item.subjectSlug === query.subject : true))
    .filter((item) => (query.category ? item.category === query.category : true))
    .filter((item) => {
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.category.includes(needle)
      );
    })
    .map((item) => toPublicExercise(snapshot, curriculum, item.slug)!)
    .filter(Boolean);
}

export function catalogSummary(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot) {
  const published = snapshot.exercises.filter((item) => item.status === "published");
  const subjects = new Map<string, number>();
  for (const exercise of published) {
    subjects.set(exercise.subjectSlug, (subjects.get(exercise.subjectSlug) ?? 0) + 1);
  }
  return {
    total: published.length,
    byDifficulty: {
      easy: published.filter((item) => item.difficulty === "easy").length,
      medium: published.filter((item) => item.difficulty === "medium").length,
      hard: published.filter((item) => item.difficulty === "hard").length,
    },
    subjects: [...subjects.entries()].map(([slug, count]) => ({
      slug,
      title: curriculum.subjects.find((item) => item.slug === slug)?.title ?? slug,
      count,
    })),
    featured: published.filter((item) => item.featured).map((item) => item.slug),
  };
}

export function toPublicQuestion(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot, slug: string): PublicQuestion | null {
  const question = snapshot.questions.find((item) => item.slug === slug && item.status === "published");
  if (!question) return null;
  const titles = titleOf(curriculum, question.subjectSlug, question.topicSlug);
  return {
    slug: question.slug,
    questionText: question.questionText,
    questionType: question.questionType,
    options: question.options,
    subjectSlug: question.subjectSlug,
    subjectTitle: titles.subjectTitle,
    moduleSlug: question.moduleSlug,
    topicSlug: question.topicSlug,
    topicTitle: titles.topicTitle,
    difficulty: question.difficulty,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
    tags: question.tags,
    code: question.code,
    codeLanguage: question.codeLanguage,
  };
}

export type QuestionListQuery = {
  subject?: string;
  module?: string;
  topic?: string;
  difficulty?: QuestionDifficulty;
  tag?: string;
  mode?: PracticeMode;
  count?: number;
  date?: string;
};

function hashText(value: string): number {
  let hash = 0;
  for (const char of value) hash = (Math.imul(hash, 33) + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function selectQuestions(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot, query: QuestionListQuery) {
  let rows = snapshot.questions.filter((item) => item.status === "published");
  const mode = query.mode ?? "mixed";
  if (mode === "interview") rows = rows.filter((item) => item.tags.includes("interview"));
  else if (mode === "placement") rows = rows.filter((item) => item.tags.includes("placement"));
  else if (mode === "competitive") rows = rows.filter((item) => item.tags.includes("competitive"));
  else {
    if (query.subject) rows = rows.filter((item) => item.subjectSlug === query.subject);
    if (query.module) rows = rows.filter((item) => item.moduleSlug === query.module);
    if (query.topic) rows = rows.filter((item) => item.topicSlug === query.topic);
  }
  if (query.difficulty) rows = rows.filter((item) => item.difficulty === query.difficulty);
  rows = [...rows].sort((a, b) => a.slug.localeCompare(b.slug));
  if (mode === "daily") {
    const day = query.date ?? new Date().toISOString().slice(0, 10);
    const start = rows.length === 0 ? 0 : hashText(day) % rows.length;
    const rotated = rows.map((_, index) => rows[(start + index) % rows.length]!);
    rows = rotated;
  }
  const count = query.count && query.count > 0 ? Math.min(query.count, rows.length) : rows.length;
  return rows.slice(0, count).map((item) => toPublicQuestion(snapshot, curriculum, item.slug)!);
}

export function questionBankOutline(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot) {
  const published = snapshot.questions.filter((item) => item.status === "published");
  const subjects = curriculum.subjects
    .filter((subject) => subject.status === "published")
    .map((subject) => {
      const rows = published.filter((item) => item.subjectSlug === subject.slug);
      const topics = curriculum.topics
        .filter((topic) => topic.subjectSlug === subject.slug && topic.status === "published")
        .map((topic) => ({
          slug: topic.slug,
          title: topic.title,
          moduleSlug: topic.moduleSlug,
          count: rows.filter((item) => item.topicSlug === topic.slug).length,
        }))
        .filter((topic) => topic.count > 0);
      return {
        slug: subject.slug,
        title: subject.title,
        categorySlug: subject.categorySlug,
        count: rows.length,
        topics,
      };
    });
  return {
    subjects,
    difficulties: ["beginner", "easy", "medium", "hard", "advanced"] as const,
    total: published.length,
  };
}

export function gradeAnswers(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot, answers: SubmittedAnswer[]) {
  const results = answers.flatMap((answer) => {
    const question = snapshot.questions.find((item) => item.slug === answer.slug && item.status === "published");
    if (!question) return [];
    const titles = titleOf(curriculum, question.subjectSlug, question.topicSlug);
    return [gradeQuestion(question, answer.response, titles)];
  });
  const totals = scoreGrade(results);
  const topics = new Map<string, { topicSlug: string; topicTitle: string; correct: number; total: number }>();
  for (const result of results) {
    const current = topics.get(result.topicSlug) ?? {
      topicSlug: result.topicSlug,
      topicTitle: result.topicTitle,
      correct: 0,
      total: 0,
    };
    current.total += 1;
    if (result.correct) current.correct += 1;
    topics.set(result.topicSlug, current);
  }
  const topicPerformance = [...topics.values()];
  const weakTopics = topicPerformance.filter((item) => item.correct < item.total);
  return { ...totals, results, topicPerformance, weakTopics };
}

export function publicQuiz(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot, slug: string) {
  const quiz = snapshot.quizzes.find((item) => item.slug === slug && item.status === "published");
  if (!quiz) return null;
  const questionsForQuiz = quiz.questionSlugs
    .map((questionSlug) => toPublicQuestion(snapshot, curriculum, questionSlug))
    .filter((item): item is PublicQuestion => item != null);
  const totalMarks = snapshot.questions
    .filter((item) => quiz.questionSlugs.includes(item.slug))
    .reduce((total, item) => total + item.marks, 0);
  return {
    slug: quiz.slug,
    title: quiz.title,
    description: quiz.description,
    kind: quiz.kind,
    subjectSlug: quiz.subjectSlug,
    subjectTitle: curriculum.subjects.find((item) => item.slug === quiz.subjectSlug)?.title ?? quiz.subjectSlug,
    durationMinutes: quiz.durationMinutes,
    passingMarks: quiz.passingMarks,
    totalMarks,
    questions: questionsForQuiz,
  };
}

export function listPublicQuizzes(snapshot: PracticeSnapshot, curriculum: CurriculumSnapshot) {
  return snapshot.quizzes
    .filter((item) => item.status === "published")
    .map((item) => publicQuiz(snapshot, curriculum, item.slug)!)
    .map(({ questions: quizQuestions, ...quiz }) => ({ ...quiz, questionCount: quizQuestions.length }));
}

type SandboxResult = {
  verdict: ExecutionVerdict;
  stdout: string;
  stderr: string;
  compileOutput: string;
  timeMs?: number;
  memoryKb?: number;
  message: string;
};

export function reportForTests(
  cases: Array<{ order: number; input: string; expectedOutput: string; isHidden: boolean }>,
  runs: SandboxResult[],
): ExerciseRunReport {
  const tests: TestRunResult[] = cases.map((testCase, index) => {
    const run = runs[index];
    if (!run) {
      return { order: testCase.order, hidden: testCase.isHidden, verdict: "execution_failed", message: "No result." };
    }
    if (run.verdict !== "accepted") {
      return {
        order: testCase.order,
        hidden: testCase.isHidden,
        verdict: run.verdict,
        input: testCase.isHidden ? undefined : testCase.input,
        expectedOutput: testCase.isHidden ? undefined : testCase.expectedOutput,
        actualOutput: testCase.isHidden ? undefined : run.stdout,
        stderr: testCase.isHidden ? undefined : run.stderr || run.compileOutput,
        timeMs: run.timeMs,
        memoryKb: run.memoryKb,
        message: run.message,
      };
    }
    const matched = outputsMatch(run.stdout, testCase.expectedOutput);
    return {
      order: testCase.order,
      hidden: testCase.isHidden,
      verdict: matched ? "accepted" : "wrong_answer",
      input: testCase.isHidden ? undefined : testCase.input,
      expectedOutput: testCase.isHidden ? undefined : testCase.expectedOutput,
      actualOutput: testCase.isHidden ? undefined : run.stdout,
      stderr: testCase.isHidden ? undefined : run.stderr,
      timeMs: run.timeMs,
      memoryKb: run.memoryKb,
      message: matched ? "Accepted" : "Wrong answer",
    };
  });
  const priority: ExecutionVerdict[] = [
    "compilation_error",
    "runtime_error",
    "time_limit_exceeded",
    "execution_failed",
    "pending",
    "wrong_answer",
    "accepted",
  ];
  const verdict = priority.find((item) => tests.some((test) => test.verdict === item)) ?? "accepted";
  return {
    verdict,
    tests,
    passed: tests.filter((test) => test.verdict === "accepted").length,
    total: tests.length,
  };
}
