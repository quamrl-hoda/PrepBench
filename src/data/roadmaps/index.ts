import { getCurriculumSnapshot } from "@/data/curriculum";
import { getInterviewSnapshot } from "@/data/interview";
import { getPracticeSnapshot } from "@/data/practice";
import { roadmapCatalog, roadmapCategories } from "@/data/roadmaps/catalog";
import { careerRoadmaps } from "@/data/roadmaps/published";
import { moreRoadmaps } from "@/data/roadmaps/rest";
import type { CurriculumSnapshot } from "@/types/curriculum";
import type { InterviewSnapshot } from "@/types/interview";
import type { PracticeSnapshot } from "@/types/practice";
import type { CareerRoadmapRecord, RoadmapSnapshot } from "@/types/roadmap";

const stageTitles = [
  "Foundations",
  "Core skills",
  "Intermediate skills",
  "Advanced skills",
  "Practical projects",
  "Interview preparation",
  "Job readiness",
];

export function assertRoadmapSnapshot(
  snapshot: RoadmapSnapshot,
  curriculum: CurriculumSnapshot,
  practice: PracticeSnapshot,
  interview: InterviewSnapshot,
): void {
  const subjects = new Set(curriculum.subjects.map((item) => item.slug));
  const topics = new Set(
    curriculum.topics.map((item) => `${item.subjectSlug}:${item.slug}`),
  );
  const exercises = new Set(practice.exercises.map((item) => item.slug));
  const quizzes = new Set(practice.quizzes.map((item) => item.slug));
  const questions = new Set(interview.questions.map((item) => item.slug));
  const roles = new Set(interview.roles.map((item) => item.slug));
  const published = new Set(
    snapshot.catalog
      .filter((item) => item.status === "published")
      .map((item) => item.slug),
  );
  const slugs = new Set<string>();
  if (snapshot.roadmaps.length !== published.size) {
    throw new Error("Published catalog and roadmap records disagree.");
  }
  for (const roadmap of snapshot.roadmaps) {
    if (slugs.has(roadmap.slug)) throw new Error(`Duplicate roadmap ${roadmap.slug}`);
    slugs.add(roadmap.slug);
    if (!published.has(roadmap.slug))
      throw new Error(`Roadmap ${roadmap.slug} is not in the catalog.`);
    if (roadmap.stages.length !== 7)
      throw new Error(`${roadmap.slug} needs seven stages.`);
    const hours = roadmap.stages.reduce(
      (total, stage) => total + stage.estimatedHours,
      0,
    );
    if (hours !== roadmap.estimatedHours)
      throw new Error(`${roadmap.slug} hours do not add up.`);
    const levels = new Set(roadmap.projects.map((item) => item.level));
    for (const level of ["beginner", "intermediate", "advanced"] as const) {
      if (!levels.has(level))
        throw new Error(`${roadmap.slug} missing ${level} project.`);
    }
    const projectSlugs = new Set(roadmap.projects.map((item) => item.slug));
    const checks = new Set<string>();
    roadmap.stages.forEach((stage, index) => {
      if (stage.title !== stageTitles[index])
        throw new Error(`${roadmap.slug} stage ${index + 1} is ${stage.title}`);
      for (const item of stage.checklist) {
        if (checks.has(item.id)) throw new Error(`Duplicate checklist ${item.id}`);
        checks.add(item.id);
      }
      for (const projectSlug of stage.projectSlugs) {
        if (!projectSlugs.has(projectSlug))
          throw new Error(`${roadmap.slug} missing project ${projectSlug}`);
      }
      for (const resource of stage.resources) {
        if (
          resource.kind === "lesson" &&
          !topics.has(`${resource.subjectSlug}:${resource.slug}`)
        ) {
          throw new Error(
            `${roadmap.slug} missing lesson ${resource.subjectSlug}/${resource.slug}`,
          );
        }
        if (resource.kind === "subject" && !subjects.has(resource.slug))
          throw new Error(`${roadmap.slug} missing subject ${resource.slug}`);
        if (resource.kind === "exercise" && !exercises.has(resource.slug))
          throw new Error(`${roadmap.slug} missing exercise ${resource.slug}`);
        if (resource.kind === "quiz" && !quizzes.has(resource.slug))
          throw new Error(`${roadmap.slug} missing quiz ${resource.slug}`);
        if (resource.kind === "interview" && !questions.has(resource.slug))
          throw new Error(`${roadmap.slug} missing question ${resource.slug}`);
        if (resource.kind === "interview-role" && !roles.has(resource.slug))
          throw new Error(`${roadmap.slug} missing role ${resource.slug}`);
      }
    });
    const text = JSON.stringify(roadmap);
    if (/guaranteed (job|offer)|you will be hired|earn ₹|\$\d{2,}/i.test(text)) {
      throw new Error(`${roadmap.slug} contains a promise this catalog does not make.`);
    }
  }
}

let cached: RoadmapSnapshot | null = null;

export function getRoadmapSnapshot(): RoadmapSnapshot {
  if (cached) return cached;
  const snapshot = {
    categories: [...roadmapCategories],
    catalog: roadmapCatalog,
    roadmaps: [...careerRoadmaps, ...moreRoadmaps],
  };
  assertRoadmapSnapshot(
    snapshot,
    getCurriculumSnapshot(),
    getPracticeSnapshot(),
    getInterviewSnapshot(),
  );
  cached = snapshot;
  return snapshot;
}

export function roadmapBySlug(
  snapshot: RoadmapSnapshot,
  slug: string,
): CareerRoadmapRecord | undefined {
  return snapshot.roadmaps.find((item) => item.slug === slug);
}
