import { Suspense } from "react";

import { CareerRoadmapDashboard } from "@/components/roadmap/career-roadmap-dashboard";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import {
  durationBuckets,
  skillsInUse,
  type RoadmapListQuery,
} from "@/services/roadmap-query";
import { readRoadmapHome } from "@/services/roadmap";

export const metadata = { title: "Career roadmaps" };

type Search = {
  q?: string;
  category?: string;
  difficulty?: string;
  beginner?: string;
  duration?: string;
  skill?: string;
  sort?: string;
};

function parseQuery(raw: Search): RoadmapListQuery {
  const difficulty =
    raw.difficulty === "beginner" ||
    raw.difficulty === "intermediate" ||
    raw.difficulty === "advanced"
      ? raw.difficulty
      : undefined;
  const duration =
    raw.duration === "under-40" ||
    raw.duration === "40-to-80" ||
    raw.duration === "over-80"
      ? raw.duration
      : undefined;
  const sort =
    raw.sort === "alpha" || raw.sort === "recent" || raw.sort === "short"
      ? raw.sort
      : undefined;
  return {
    q: raw.q,
    category: raw.category,
    difficulty,
    beginner: raw.beginner === "1",
    duration,
    skill: raw.skill,
    sort,
  };
}

async function RoadmapBody({ searchParams }: { searchParams: Promise<Search> }) {
  const query = parseQuery(await searchParams);
  const home = await readRoadmapHome(query);
  return (
    <Container className="py-8">
      <CareerRoadmapDashboard
        query={query}
        categories={home.categories}
        catalog={home.catalog}
        roadmaps={home.roadmaps}
        all={home.all}
        skills={skillsInUse(home.all)}
        durations={durationBuckets(home.all)}
      />
    </Container>
  );
}

export default function RoadmapsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Paths"
        title="Career roadmaps"
        description="Seven stages, linked only to lessons, exercises, and questions that are already published. Progress stays on this browser and is not synchronized across devices."
      />
      <Suspense
        fallback={
          <Container className="py-8 text-sm text-muted-foreground">
            Loading roadmaps…
          </Container>
        }
      >
        <RoadmapBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
