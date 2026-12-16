import { getMongoUri } from "@/config/env";
import { getCurriculumSnapshot } from "@/data/curriculum";
import { getPracticeSnapshot } from "@/data/practice";
import { connectToDatabase } from "@/lib/db/mongoose";
import { AssessmentResultModel } from "@/models/assessment-result";
import { ExerciseModel } from "@/models/exercise";
import { QuestionModel } from "@/models/question";
import { QuizModel } from "@/models/quiz";
import { SubmissionModel } from "@/models/submission";
import { TestCaseModel } from "@/models/test-case";
import {
  catalogSummary,
  gradeAnswers,
  listPublicExercises,
  listPublicQuizzes,
  publicQuiz,
  questionBankOutline,
  selectQuestions,
  toPublicExercise,
  type ExerciseListQuery,
  type QuestionListQuery,
} from "@/services/practice-query";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type { PracticeSnapshot } from "@/types/practice";
import type { SubmittedAnswer } from "@/lib/grade-answer";

export type PracticeSource = "database" | "bundled";

async function loadDatabaseSnapshot(): Promise<PracticeSnapshot | null> {
  if (!getMongoUri()) return null;
  await connectToDatabase();
  const exerciseCount = await ExerciseModel.countDocuments({ status: "published" });
  if (exerciseCount === 0) return null;
  const [exerciseDocs, testDocs, questionDocs, quizDocs] = await Promise.all([
    ExerciseModel.find().lean(),
    TestCaseModel.find().lean(),
    QuestionModel.find().lean(),
    QuizModel.find().lean(),
  ]);
  return {
    exercises: exerciseDocs.map((item) => ({
      slug: item.slug,
      title: item.title,
      description: item.description,
      category: item.category,
      subjectSlug: item.subjectSlug,
      moduleSlug: item.moduleSlug,
      topicSlug: item.topicSlug,
      difficulty: item.difficulty,
      inputFormat: item.inputFormat,
      outputFormat: item.outputFormat,
      constraints: item.constraints ?? [],
      starterCode: (item.starterCode ?? {}) as Record<string, string>,
      examples: item.examples ?? [],
      hints: item.hints ?? [],
      expectedComplexity: item.expectedComplexity ?? undefined,
      timeLimitMs: item.timeLimitMs,
      memoryLimitKb: item.memoryLimitKb,
      status: item.status,
      featured: Boolean(item.featured),
    })),
    testCases: testDocs.map((item) => ({
      exerciseSlug: item.exerciseSlug,
      input: item.input ?? "",
      expectedOutput: item.expectedOutput,
      isHidden: item.isHidden,
      order: item.order,
      enabled: item.status !== "disabled",
    })),
    questions: questionDocs.map((item) => ({
      slug: item.slug,
      questionText: item.questionText,
      questionType: item.questionType,
      options: item.options ?? [],
      answerKey: item.answerKey,
      explanation: item.explanation,
      distractorNotes: item.distractorNotes ?? [],
      subjectSlug: item.subjectSlug,
      moduleSlug: item.moduleSlug,
      topicSlug: item.topicSlug,
      difficulty: item.difficulty,
      marks: item.marks,
      negativeMarks: item.negativeMarks ?? 0,
      tags: item.tags ?? [],
      code: item.code ?? undefined,
      codeLanguage: item.codeLanguage ?? undefined,
      status: item.status,
    })),
    quizzes: quizDocs.map((item) => ({
      slug: item.slug,
      title: item.title,
      description: item.description,
      kind: item.kind,
      subjectSlug: item.subjectSlug,
      topicSlugs: item.topicSlugs ?? [],
      questionSlugs: item.questionSlugs,
      durationMinutes: item.durationMinutes ?? null,
      passingMarks: item.passingMarks,
      status: item.status,
    })),
  };
}

export async function loadPractice(): Promise<{ source: PracticeSource; snapshot: PracticeSnapshot; curriculum: CurriculumSnapshot }> {
  const curriculum = getCurriculumSnapshot();
  try {
    const database = await loadDatabaseSnapshot();
    if (database) return { source: "database", snapshot: database, curriculum };
  } catch {
    // A missing or unreachable database falls back to the bundled bank.
  }
  return { source: "bundled", snapshot: getPracticeSnapshot(), curriculum };
}

export async function readPracticeHome() {
  const loaded = await loadPractice();
  return {
    source: loaded.source,
    summary: catalogSummary(loaded.snapshot, loaded.curriculum),
    exercises: listPublicExercises(loaded.snapshot, loaded.curriculum),
    bank: questionBankOutline(loaded.snapshot, loaded.curriculum),
  };
}

export async function readExercises(query: ExerciseListQuery) {
  const loaded = await loadPractice();
  return listPublicExercises(loaded.snapshot, loaded.curriculum, query);
}

export async function readExercise(slug: string) {
  const loaded = await loadPractice();
  return toPublicExercise(loaded.snapshot, loaded.curriculum, slug);
}

export async function readExerciseForRun(slug: string) {
  const loaded = await loadPractice();
  const exercise = loaded.snapshot.exercises.find((item) => item.slug === slug && item.status === "published");
  if (!exercise) return null;
  const cases = loaded.snapshot.testCases
    .filter((item) => item.exerciseSlug === slug && item.enabled)
    .sort((a, b) => a.order - b.order);
  return { exercise, cases };
}

export async function readQuestionBank(query: QuestionListQuery) {
  const loaded = await loadPractice();
  return {
    source: loaded.source,
    outline: questionBankOutline(loaded.snapshot, loaded.curriculum),
    questions: selectQuestions(loaded.snapshot, loaded.curriculum, query),
  };
}

export async function gradePublished(answers: SubmittedAnswer[]) {
  const loaded = await loadPractice();
  return gradeAnswers(loaded.snapshot, loaded.curriculum, answers);
}

export async function readQuizzes() {
  const loaded = await loadPractice();
  return listPublicQuizzes(loaded.snapshot, loaded.curriculum);
}

export async function readQuiz(slug: string) {
  const loaded = await loadPractice();
  return publicQuiz(loaded.snapshot, loaded.curriculum, slug);
}

export async function storeSubmission(input: {
  exerciseSlug: string;
  language: string;
  sourceCode: string;
  executionStatus: string;
  score: number;
  executionTime?: number;
}) {
  if (!getMongoUri()) return;
  try {
    await connectToDatabase();
    const exercise = await ExerciseModel.findOne({ slug: input.exerciseSlug }).select("_id").lean();
    await SubmissionModel.create({
      exerciseId: exercise?._id,
      exerciseSlug: input.exerciseSlug,
      language: input.language,
      sourceCode: input.sourceCode,
      executionStatus: input.executionStatus,
      score: input.score,
      executionTime: input.executionTime,
    });
  } catch {
    // Local progress still records the attempt when the database is down.
  }
}

export async function storeAssessment(input: {
  quizSlug: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  incorrectCount: number;
  timeTakenSeconds?: number;
  topicPerformance: Array<{ topicSlug: string; topicTitle: string; correct: number; total: number }>;
}) {
  if (!getMongoUri()) return;
  try {
    await connectToDatabase();
    const quiz = await QuizModel.findOne({ slug: input.quizSlug }).select("_id").lean();
    await AssessmentResultModel.create({
      quizId: quiz?._id,
      quizSlug: input.quizSlug,
      score: input.score,
      totalMarks: input.totalMarks,
      correctCount: input.correctCount,
      incorrectCount: input.incorrectCount,
      timeTakenSeconds: input.timeTakenSeconds,
      topicPerformance: input.topicPerformance,
    });
  } catch {
    // The browser keeps the result when the database is down.
  }
}
