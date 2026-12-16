import type { CareerRoadmapRecord } from "@/types/roadmap";

export type DashboardTopic = { slug: string; title: string };
export type DashboardModule = { slug: string; title: string; topics: DashboardTopic[] };
export type DashboardSubject = {
  slug: string;
  title: string;
  modules: DashboardModule[];
};

export type DashboardExercise = {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  subjectSlug: string;
  subjectTitle: string;
  topicSlug: string;
  topicTitle: string;
};

export type DashboardQuiz = { slug: string; title: string; subjectSlug: string };
export type DashboardQuestion = {
  slug: string;
  title: string;
  subjectSlug: string;
  difficulty: string;
  topicSlug: string;
};
export type DashboardInterviewQuestion = { slug: string; title: string };

export type DashboardCatalog = {
  subjects: DashboardSubject[];
  exercises: DashboardExercise[];
  quizzes: DashboardQuiz[];
  questions: DashboardQuestion[];
  interviewQuestions: DashboardInterviewQuestion[];
  roadmaps: CareerRoadmapRecord[];
};
