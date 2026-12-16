import type {
  CareerRoadmapRecord,
  RoadmapResource,
  RoadmapStageRecord,
} from "@/types/roadmap";

const stageMeta = [
  ["foundations", "Foundations"],
  ["core-skills", "Core skills"],
  ["intermediate-skills", "Intermediate skills"],
  ["advanced-skills", "Advanced skills"],
  ["practical-projects", "Practical projects"],
  ["interview-preparation", "Interview preparation"],
  ["job-readiness", "Job readiness"],
] as const;

export function lesson(
  subjectSlug: string,
  slug: string,
  label: string,
): RoadmapResource {
  return { kind: "lesson", subjectSlug, slug, label };
}

export function subject(slug: string, label: string): RoadmapResource {
  return { kind: "subject", slug, label };
}

export function exercise(slug: string, label: string): RoadmapResource {
  return { kind: "exercise", slug, label };
}

export function quiz(slug: string, label: string): RoadmapResource {
  return { kind: "quiz", slug, label };
}

export function interview(slug: string, label: string): RoadmapResource {
  return { kind: "interview", slug, label };
}

export function interviewRole(slug: string, label: string): RoadmapResource {
  return { kind: "interview-role", slug, label };
}

export type StageDraft = {
  description: string;
  objectives: string[];
  skills: string[];
  topics: string[];
  estimatedHours: number;
  prerequisites: string[];
  resources: RoadmapResource[];
  projectSlugs?: string[];
  tasks: string[];
  checklist: string[];
};

export function stages(drafts: StageDraft[]): RoadmapStageRecord[] {
  if (drafts.length !== 7)
    throw new Error(`Expected 7 stages, received ${drafts.length}.`);
  return drafts.map((draft, index) => {
    const meta = stageMeta[index];
    if (!meta) throw new Error("A roadmap has more than seven stages.");
    const [slug, title] = meta;
    return {
      slug,
      title,
      order: index + 1,
      description: draft.description,
      objectives: draft.objectives,
      skills: draft.skills,
      topics: draft.topics,
      estimatedHours: draft.estimatedHours,
      prerequisites: draft.prerequisites,
      resources: draft.resources,
      projectSlugs: draft.projectSlugs ?? [],
      tasks: draft.tasks,
      checklist: draft.checklist.map((label, item) => ({
        id: `${slug}-${item + 1}`,
        label,
      })),
    };
  });
}

export function career(
  input: Omit<CareerRoadmapRecord, "estimatedHours" | "status">,
): CareerRoadmapRecord {
  return {
    ...input,
    status: "published",
    estimatedHours: input.stages.reduce(
      (total, stage) => total + stage.estimatedHours,
      0,
    ),
  };
}
