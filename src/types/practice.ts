export type ExerciseDifficulty = "easy" | "medium" | "hard";

export type QuestionDifficulty = "beginner" | "easy" | "medium" | "hard" | "advanced";

export type PublishStatus = "draft" | "published";

export type QuestionType =
  | "single"
  | "multiple"
  | "true_false"
  | "fill_blank"
  | "predict_output"
  | "find_error"
  | "identify_code"
  | "concept"
  | "scenario";

export type PracticeMode =
  | "topic"
  | "module"
  | "subject"
  | "mixed"
  | "interview"
  | "placement"
  | "competitive"
  | "daily"
  | "timed";

export type ExecutionVerdict =
  | "accepted"
  | "wrong_answer"
  | "compilation_error"
  | "runtime_error"
  | "time_limit_exceeded"
  | "execution_failed"
  | "pending";

export type AnswerOption = {
  id: string;
  text: string;
};

export type ExerciseExample = {
  input: string;
  output: string;
  explanation: string;
};

export type ExerciseRecord = {
  slug: string;
  title: string;
  description: string;
  category: string;
  subjectSlug: string;
  moduleSlug: string;
  topicSlug: string;
  difficulty: ExerciseDifficulty;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  starterCode: Record<string, string>;
  examples: ExerciseExample[];
  hints: string[];
  expectedComplexity?: string;
  timeLimitMs: number;
  memoryLimitKb: number;
  status: PublishStatus;
  featured: boolean;
};

export type TestCaseRecord = {
  exerciseSlug: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  order: number;
  enabled: boolean;
};

export type DistractorNote = {
  optionId: string;
  reason: string;
};

export type QuestionRecord = {
  slug: string;
  questionText: string;
  questionType: QuestionType;
  options: AnswerOption[];
  answerKey: string[];
  explanation: string;
  distractorNotes: DistractorNote[];
  subjectSlug: string;
  moduleSlug: string;
  topicSlug: string;
  difficulty: QuestionDifficulty;
  marks: number;
  negativeMarks: number;
  tags: string[];
  code?: string;
  codeLanguage?: string;
  status: PublishStatus;
};

export type QuizKind = "topic" | "module" | "subject" | "beginner" | "intermediate" | "advanced";

export type QuizRecord = {
  slug: string;
  title: string;
  description: string;
  kind: QuizKind;
  subjectSlug: string;
  topicSlugs: string[];
  questionSlugs: string[];
  durationMinutes: number | null;
  passingMarks: number;
  status: PublishStatus;
};

export type PracticeSnapshot = {
  exercises: ExerciseRecord[];
  testCases: TestCaseRecord[];
  questions: QuestionRecord[];
  quizzes: QuizRecord[];
};

export type PublicTestCase = {
  order: number;
  input: string;
  expectedOutput: string;
};

export type PublicExercise = {
  slug: string;
  title: string;
  description: string;
  category: string;
  subjectSlug: string;
  subjectTitle: string;
  moduleSlug: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: ExerciseDifficulty;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  starterCode: Record<string, string>;
  examples: ExerciseExample[];
  hints: string[];
  expectedComplexity?: string;
  timeLimitMs: number;
  memoryLimitKb: number;
  featured: boolean;
  sampleTests: PublicTestCase[];
  languages: string[];
  categoryLabel: string;
  scored: boolean;
};

export type PublicQuestion = {
  slug: string;
  questionText: string;
  questionType: QuestionType;
  options: AnswerOption[];
  subjectSlug: string;
  subjectTitle: string;
  moduleSlug: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: QuestionDifficulty;
  marks: number;
  negativeMarks: number;
  tags: string[];
  code?: string;
  codeLanguage?: string;
};

export type GradeResult = {
  slug: string;
  correct: boolean;
  marksAwarded: number;
  maxMarks: number;
  correctOptionIds: string[];
  explanation: string;
  distractorNotes: DistractorNote[];
  subjectSlug: string;
  subjectTitle: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: QuestionDifficulty;
};

export type TestRunResult = {
  order: number;
  hidden: boolean;
  verdict: ExecutionVerdict;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  stderr?: string;
  timeMs?: number;
  memoryKb?: number;
  message?: string;
};

export type ExerciseRunReport = {
  verdict: ExecutionVerdict;
  tests: TestRunResult[];
  passed: number;
  total: number;
  message?: string;
};
