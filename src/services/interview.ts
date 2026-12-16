import { getMongoUri } from "@/config/env";
import { getCurriculumSnapshot } from "@/data/curriculum";
import { getInterviewSnapshot } from "@/data/interview";
import { connectToDatabase } from "@/lib/db/mongoose";
import { InterviewQuestionModel } from "@/models/interview-question";
import { InterviewRoleModel } from "@/models/interview-role";
import {
  interviewOutline,
  listInterviewQuestions,
  questionsForRole,
  selectMockQuestions,
  subjectTitle,
  type InterviewListQuery,
} from "@/services/interview-query";
import type { InterviewQuestionRecord, InterviewRoleRecord, InterviewSnapshot } from "@/types/interview";

async function loadDatabase(): Promise<InterviewSnapshot | null> {
  if (!getMongoUri()) return null;
  await connectToDatabase();
  const count = await InterviewQuestionModel.countDocuments({ status: "published" });
  if (count === 0) return null;
  const bundled = getInterviewSnapshot();
  const [questionDocs, roleDocs] = await Promise.all([
    InterviewQuestionModel.find().lean(),
    InterviewRoleModel.find().lean(),
  ]);
  const questions = questionDocs.map((item) => ({
    slug: item.slug,
    title: item.title,
    questionText: item.questionText,
    answer: item.answer,
    explanation: item.explanation ?? [],
    examples: item.examples ?? [],
    codeExamples: item.codeExamples ?? [],
    commonMistakes: item.commonMistakes ?? [],
    followUpQuestions: item.followUpQuestions ?? [],
    tips: item.tips ?? [],
    difficulty: item.difficulty,
    questionType: item.questionType,
    subjectSlug: item.subjectSlug,
    topicSlug: item.topicSlug ?? undefined,
    topicTitle: item.topicTitle ?? undefined,
    roleSlugs: item.roleSlugs ?? [],
    tags: item.tags ?? [],
    dsaArea: item.dsaArea ?? undefined,
    exerciseSlug: item.exerciseSlug ?? undefined,
    whyAsked: item.whyAsked ?? undefined,
    answerStructure: item.answerStructure ?? [],
    sampleAnswer: item.sampleAnswer ?? undefined,
    status: item.status,
  })) as InterviewQuestionRecord[];
  const roles = (roleDocs.length > 0 ? roleDocs : bundled.roles).map((item) => ({
    name: item.name,
    slug: item.slug,
    description: item.description,
    requiredSkills: item.requiredSkills ?? [],
    subjectSlugs: "subjectSlugs" in item ? item.subjectSlugs : [],
    questionSlugs: item.questionSlugs ?? [],
    exerciseSlugs: item.exerciseSlugs ?? [],
    preparationTopics: item.preparationTopics ?? [],
    roadmap: item.roadmap ?? [],
    status: item.status,
  })) as InterviewRoleRecord[];
  return { categories: bundled.categories, roles, questions };
}

export async function loadInterview() {
  const curriculum = getCurriculumSnapshot();
  try {
    const database = await loadDatabase();
    if (database) return { source: "database" as const, snapshot: database, curriculum };
  } catch {
    // A missing database falls back to the bundled bank.
  }
  return { source: "bundled" as const, snapshot: getInterviewSnapshot(), curriculum };
}

export async function readInterviewHome() {
  const loaded = await loadInterview();
  return {
    source: loaded.source,
    categories: loaded.snapshot.categories,
    roles: loaded.snapshot.roles.filter((item) => item.status === "published"),
    outline: interviewOutline(loaded.snapshot, loaded.curriculum),
    questions: listInterviewQuestions(loaded.snapshot),
  };
}

export async function readInterviewQuestions(query: InterviewListQuery) {
  const loaded = await loadInterview();
  return listInterviewQuestions(loaded.snapshot, query).map((question) => ({
    ...question,
    subjectTitle: subjectTitle(loaded.curriculum, question.subjectSlug),
  }));
}

export async function readInterviewQuestion(slug: string) {
  const loaded = await loadInterview();
  const question = loaded.snapshot.questions.find((item) => item.slug === slug && item.status === "published");
  if (!question) return null;
  return { ...question, subjectTitle: subjectTitle(loaded.curriculum, question.subjectSlug) };
}

export async function readRole(slug: string) {
  const loaded = await loadInterview();
  const role = loaded.snapshot.roles.find((item) => item.slug === slug && item.status === "published");
  if (!role) return null;
  return {
    role,
    questions: questionsForRole(loaded.snapshot, slug).map((question) => ({
      ...question,
      subjectTitle: subjectTitle(loaded.curriculum, question.subjectSlug),
    })),
    subjects: role.subjectSlugs.map((subjectSlug) => ({
      slug: subjectSlug,
      title: subjectTitle(loaded.curriculum, subjectSlug),
    })),
  };
}

export async function readMockSelection(input: {
  roleSlug?: string;
  kind: string;
  difficulty?: InterviewListQuery["difficulty"];
  count: number;
}) {
  const loaded = await loadInterview();
  return selectMockQuestions(loaded.snapshot, input).map((question) => ({
    ...question,
    subjectTitle: subjectTitle(loaded.curriculum, question.subjectSlug),
  }));
}
