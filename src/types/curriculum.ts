export type PublishStatus = "draft" | "published";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type TheorySection = {
  heading: string;
  body: string;
};

export type CodeExample = {
  title: string;
  language: string;
  code: string;
  explanation: string;
};

export type RealWorldExample = {
  title: string;
  body: string;
};

export type LessonBody = {
  introduction: string;
  theorySections: TheorySection[];
  codeExamples: CodeExample[];
  realWorldExamples: RealWorldExample[];
  keyTakeaways: string[];
};

export type CategoryRecord = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  thumbnail: string;
  order: number;
  status: PublishStatus;
};

export type SubjectRecord = {
  title: string;
  slug: string;
  description: string;
  categorySlug: string;
  difficulty: Difficulty;
  estimatedDuration: string;
  prerequisites: string[];
  skills: string[];
  learningObjectives: string[];
  thumbnail: string;
  tags: string[];
  status: PublishStatus;
  order: number;
};

export type ModuleRecord = {
  subjectSlug: string;
  title: string;
  slug: string;
  description: string;
  learningObjectives: string[];
  order: number;
  status: PublishStatus;
};

export type TopicRecord = {
  subjectSlug: string;
  moduleSlug: string;
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
  order: number;
  status: PublishStatus;
};

export type LessonRecord = LessonBody & {
  subjectSlug: string;
  topicSlug: string;
};

export type CurriculumSnapshot = {
  categories: CategoryRecord[];
  subjects: SubjectRecord[];
  modules: ModuleRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
};

export type SubjectSort = "title" | "order";

export type SubjectQuery = {
  q?: string;
  category?: string;
  difficulty?: Difficulty;
  sort: SubjectSort;
  page: number;
  limit: number;
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CategoryListItem = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  thumbnail: string;
  order: number;
  subjectCount: number;
};

export type SubjectListItem = {
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  difficulty: Difficulty;
  estimatedDuration: string;
  moduleCount: number;
  topicCount: number;
  tags: string[];
  hasCurriculum: boolean;
  order: number;
};

export type SyllabusTopic = {
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
  order: number;
};

export type SyllabusModule = {
  id: string;
  slug: string;
  title: string;
  description: string;
  learningObjectives: string[];
  order: number;
  topics: SyllabusTopic[];
};

export type SubjectDetail = SubjectListItem & {
  prerequisites: string[];
  skills: string[];
  learningObjectives: string[];
  modules: SyllabusModule[];
  related: SubjectListItem[];
};

export type TopicDetail = {
  subjectSlug: string;
  subjectTitle: string;
  moduleSlug: string;
  moduleTitle: string;
  topic: SyllabusTopic;
  lesson: LessonBody | null;
  modules: SyllabusModule[];
  moduleCount: number;
  topicCount: number;
};

export type CurriculumSourceName = "database" | "bundled";
