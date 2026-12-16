export type RoadmapDifficulty = "beginner" | "intermediate" | "advanced";
export type ProjectLevel = "beginner" | "intermediate" | "advanced";

export type RoadmapResourceKind =
  "lesson" | "subject" | "exercise" | "quiz" | "interview" | "interview-role";

export type RoadmapResource = {
  kind: RoadmapResourceKind;
  slug: string;
  subjectSlug?: string;
  label: string;
};

export type RoadmapChecklistItem = {
  id: string;
  label: string;
};

export type RoadmapProject = {
  slug: string;
  name: string;
  level: ProjectLevel;
  description: string;
  problem: string;
  objectives: string[];
  technologies: string[];
  prerequisites: string[];
  features: string[];
  outcome: string;
  steps: string[];
  extensions: string[];
};

export type RoadmapStageRecord = {
  slug: string;
  title: string;
  order: number;
  description: string;
  objectives: string[];
  skills: string[];
  topics: string[];
  estimatedHours: number;
  prerequisites: string[];
  resources: RoadmapResource[];
  projectSlugs: string[];
  tasks: string[];
  checklist: RoadmapChecklistItem[];
};

export type CareerRoadmapRecord = {
  title: string;
  slug: string;
  description: string;
  category: string;
  categorySlug: string;
  overview: string;
  responsibilities: string[];
  targetAudience: string;
  prerequisites: string[];
  tools: string[];
  estimatedHours: number;
  difficulty: RoadmapDifficulty;
  beginnerFriendly: boolean;
  skills: string[];
  stages: RoadmapStageRecord[];
  projects: RoadmapProject[];
  portfolio: string[];
  readiness: string[];
  nextSteps: string[];
  addedOrder: number;
  featured: boolean;
  status: "published";
};

export type RoadmapCatalogEntry = {
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  status: "published" | "unavailable";
};

export type RoadmapSnapshot = {
  categories: Array<{ slug: string; name: string }>;
  catalog: RoadmapCatalogEntry[];
  roadmaps: CareerRoadmapRecord[];
};
