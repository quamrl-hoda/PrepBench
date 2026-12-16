import type {
  CareerRoadmapRecord,
  RoadmapCatalogEntry,
  RoadmapResource,
  RoadmapSnapshot,
} from "@/types/roadmap";

export type RoadmapListQuery = {
  q?: string;
  category?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
  beginner?: boolean;
  duration?: "under-40" | "40-to-80" | "over-80";
  skill?: string;
  sort?: "alpha" | "recent" | "short";
};

export function resourceHref(resource: RoadmapResource): string {
  if (resource.kind === "lesson")
    return `/learn/${resource.subjectSlug}/${resource.slug}`;
  if (resource.kind === "subject") return `/learn/${resource.slug}`;
  if (resource.kind === "exercise") return `/practice/${resource.slug}`;
  if (resource.kind === "quiz") return `/practice/quiz/${resource.slug}`;
  if (resource.kind === "interview") return `/interview/question/${resource.slug}`;
  return `/interview/roles/${resource.slug}`;
}

export function checklistIds(roadmap: CareerRoadmapRecord): string[] {
  return roadmap.stages.flatMap((stage) => stage.checklist.map((item) => item.id));
}

export function completionStats(
  roadmap: CareerRoadmapRecord,
  doneChecks: string[],
  doneProjects: string[],
) {
  const checks = new Set(doneChecks);
  const projects = new Set(doneProjects);
  const checkTotal = checklistIds(roadmap);
  const done =
    checkTotal.filter((id) => checks.has(id)).length +
    roadmap.projects.filter((item) => projects.has(item.slug)).length;
  const total = checkTotal.length + roadmap.projects.length;
  const current =
    roadmap.stages.find((stage) =>
      stage.checklist.some((item) => !checks.has(item.id)),
    ) ?? roadmap.stages.at(-1);
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    currentSlug: current?.slug ?? "",
    currentTitle: current?.title ?? "",
  };
}

export function listRoadmaps(snapshot: RoadmapSnapshot, query: RoadmapListQuery = {}) {
  const needle = query.q?.trim().toLowerCase();
  let rows = snapshot.roadmaps.filter((item) => item.status === "published");
  if (query.category)
    rows = rows.filter((item) => item.categorySlug === query.category);
  if (query.difficulty)
    rows = rows.filter((item) => item.difficulty === query.difficulty);
  if (query.beginner) rows = rows.filter((item) => item.beginnerFriendly);
  if (query.skill)
    rows = rows.filter((item) => item.skills.includes(query.skill as string));
  if (query.duration === "under-40")
    rows = rows.filter((item) => item.estimatedHours < 40);
  if (query.duration === "40-to-80")
    rows = rows.filter(
      (item) => item.estimatedHours >= 40 && item.estimatedHours <= 80,
    );
  if (query.duration === "over-80")
    rows = rows.filter((item) => item.estimatedHours > 80);
  if (needle) {
    rows = rows.filter((item) =>
      [item.title, item.description, item.category, ...item.skills]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }
  const sort = query.sort ?? "alpha";
  rows.sort((a, b) => {
    if (sort === "recent") return b.addedOrder - a.addedOrder;
    if (sort === "short")
      return a.estimatedHours - b.estimatedHours || a.title.localeCompare(b.title);
    return a.title.localeCompare(b.title);
  });
  return rows;
}

export function skillsInUse(roadmaps: CareerRoadmapRecord[]): string[] {
  return [...new Set(roadmaps.flatMap((item) => item.skills))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function durationBuckets(roadmaps: CareerRoadmapRecord[]) {
  return [
    {
      id: "under-40" as const,
      label: "Under 40 hours",
      count: roadmaps.filter((item) => item.estimatedHours < 40).length,
    },
    {
      id: "40-to-80" as const,
      label: "40 to 80 hours",
      count: roadmaps.filter(
        (item) => item.estimatedHours >= 40 && item.estimatedHours <= 80,
      ).length,
    },
    {
      id: "over-80" as const,
      label: "Over 80 hours",
      count: roadmaps.filter((item) => item.estimatedHours > 80).length,
    },
  ].filter((item) => item.count > 0);
}

export function catalogForCategory(
  snapshot: RoadmapSnapshot,
  categorySlug?: string,
): RoadmapCatalogEntry[] {
  return snapshot.catalog.filter((item) =>
    categorySlug ? item.categorySlug === categorySlug : true,
  );
}

export type Recommendation = { title: string; href: string; reason: string };

export function recommendNext(
  roadmap: CareerRoadmapRecord,
  doneChecks: string[],
  signals: { lessons: string[]; exercises: string[]; questions: string[] },
): Recommendation {
  const done = new Set(doneChecks);
  const lessons = new Set(signals.lessons);
  const exercises = new Set(signals.exercises);
  const questions = new Set(signals.questions);
  for (const stage of roadmap.stages) {
    const open = stage.checklist.some((item) => !done.has(item.id));
    if (!open) continue;
    for (const resource of stage.resources) {
      if (
        resource.kind === "lesson" &&
        !lessons.has(`${resource.subjectSlug}:${resource.slug}`)
      ) {
        return {
          title: resource.label,
          href: resourceHref(resource),
          reason: `${stage.title} lists this lesson, and it is not marked complete in learning progress on this browser.`,
        };
      }
      if (resource.kind === "exercise" && !exercises.has(resource.slug)) {
        return {
          title: resource.label,
          href: resourceHref(resource),
          reason: `${stage.title} lists this exercise, and it is not in the solved practice set on this browser.`,
        };
      }
      if (resource.kind === "interview" && !questions.has(resource.slug)) {
        return {
          title: resource.label,
          href: resourceHref(resource),
          reason: `${stage.title} lists this question, and it is not marked prepared in interview progress on this browser.`,
        };
      }
    }
    const pending = stage.checklist.find((item) => !done.has(item.id));
    return {
      title: stage.title,
      href: `/roadmaps/${roadmap.slug}#${stage.slug}`,
      reason: pending
        ? `The first open checklist item is: ${pending.label}`
        : `${stage.title} is the current stage.`,
    };
  }
  return {
    title: "Checklist complete",
    href: `/roadmaps/${roadmap.slug}`,
    reason:
      "Every checklist item on this roadmap is marked on this browser. That is your own mark, not an offer.",
  };
}
