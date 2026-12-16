export type InterviewDifficulty = "beginner" | "easy" | "medium" | "hard" | "advanced";

export type InterviewQuestionKind =
  | "conceptual"
  | "coding"
  | "behavioral"
  | "situational"
  | "project"
  | "scenario";

export type CodeExample = {
  language: string;
  code: string;
  explanation: string;
};

export type InterviewQuestionRecord = {
  slug: string;
  title: string;
  questionText: string;
  answer: string;
  explanation: string[];
  examples: string[];
  codeExamples: CodeExample[];
  commonMistakes: string[];
  followUpQuestions: string[];
  tips: string[];
  difficulty: InterviewDifficulty;
  questionType: InterviewQuestionKind;
  /** Curriculum subject slug, or "hr" for behavioral questions. */
  subjectSlug: string;
  topicSlug?: string;
  topicTitle?: string;
  roleSlugs: string[];
  tags: string[];
  dsaArea?: string;
  exerciseSlug?: string;
  whyAsked?: string;
  answerStructure?: string[];
  sampleAnswer?: string;
  status: "draft" | "published";
};

export type InterviewCategoryRecord = {
  name: string;
  slug: string;
  description: string;
  href: string;
  status: "published";
};

export type InterviewRoleRecord = {
  name: string;
  slug: string;
  description: string;
  requiredSkills: string[];
  subjectSlugs: string[];
  questionSlugs: string[];
  exerciseSlugs: string[];
  preparationTopics: string[];
  roadmap: string[];
  status: "published";
};

export type InterviewSnapshot = {
  categories: InterviewCategoryRecord[];
  roles: InterviewRoleRecord[];
  questions: InterviewQuestionRecord[];
};
