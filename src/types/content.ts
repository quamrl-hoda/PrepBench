export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  subjectCount: number;
}

export interface Topic {
  id: string;
  slug: string;
  title: string;
  durationMinutes: number;
  summary: string;
  content: string;
}

export interface Module {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  description: string;
  difficulty: Difficulty;
  moduleCount: number;
  topicCount: number;
  progressPercent: number;
  modules: Module[];
  tags: string[];
}

export interface PracticeSet {
  id: string;
  title: string;
  subjectSlug: string;
  questionCount: number;
  difficulty: Difficulty;
  estimatedMinutes: number;
}

export interface PracticeQuestion {
  id: string;
  setId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewPack {
  id: string;
  title: string;
  companyStyle: string;
  topicCount: number;
  difficulty: Difficulty;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  durationWeeks: number;
}

export interface CareerRoadmap {
  id: string;
  slug: string;
  title: string;
  description: string;
  steps: RoadmapStep[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  headline: string;
  streakDays: number;
  joinedLabel: string;
}

export interface NoteItem {
  id: string;
  topicId: string;
  subjectSlug: string;
  title: string;
  excerpt: string;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string;
  type: "topic" | "subject" | "roadmap";
  title: string;
  href: string;
  savedAt: string;
}

export interface AdminMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
}

export interface AdminRow {
  id: string;
  name: string;
  status: string;
  role: string;
  lastActive: string;
}