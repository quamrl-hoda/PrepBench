import Link from "next/link";

import { CareerCategoryFilter } from "@/components/roadmap/career-category-filter";
import { CareerRoadmapCard } from "@/components/roadmap/career-roadmap-card";
import { RoadmapSearch } from "@/components/roadmap/roadmap-search";
import { SavedRoadmaps } from "@/components/roadmap/saved-roadmaps";
import type { RoadmapListQuery } from "@/services/roadmap-query";
import type { CareerRoadmapRecord, RoadmapCatalogEntry } from "@/types/roadmap";

function keep(
  query: RoadmapListQuery,
  patch: Record<string, string | undefined>,
  drop: string[] = [],
) {
  const next = new URLSearchParams();
  const merged: Record<string, string | undefined> = {
    q: query.q,
    category: query.category,
    difficulty: query.difficulty,
    beginner: query.beginner ? "1" : undefined,
    duration: query.duration,
    skill: query.skill,
    sort: query.sort,
    ...patch,
  };
  for (const key of drop) delete merged[key];
  for (const [key, value] of Object.entries(merged)) {
    if (value) next.set(key, value);
  }
  const text = next.toString();
  return text ? `/roadmaps?${text}` : "/roadmaps";
}

export function CareerRoadmapDashboard({
  query,
  categories,
  catalog,
  roadmaps,
  all,
  skills,
  durations,
}: {
  query: RoadmapListQuery;
  categories: Array<{ slug: string; name: string }>;
  catalog: RoadmapCatalogEntry[];
  roadmaps: CareerRoadmapRecord[];
  all: CareerRoadmapRecord[];
  skills: string[];
  durations: Array<{ id: string; label: string }>;
}) {
  const featured = all.filter((item) => item.featured);
  const beginners = all.filter((item) => item.beginnerFriendly);
  const unavailable = catalog.filter((item) => item.status === "unavailable");
  return (
    <div className="space-y-10">
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-2xl font-semibold">Find a path</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Twelve paths have a full seven-stage plan. The other careers are listed so you
          can see they are not written yet. PrepBench does not rank paths by popularity.
        </p>
        <RoadmapSearch q={query.q} />
      </section>
      <SavedRoadmaps roadmaps={all} />
      <CareerCategoryFilter
        categories={categories}
        current={query.category}
        hrefFor={(slug) => keep(query, { category: slug }, slug ? [] : ["category"])}
      />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href={keep(query, {}, ["difficulty"])}
          className="rounded-full border border-border px-3 py-1"
        >
          Any level
        </Link>
        {(["beginner", "intermediate", "advanced"] as const).map((level) => (
          <Link
            key={level}
            href={keep(query, { difficulty: level })}
            className="rounded-full border border-border px-3 py-1 capitalize"
          >
            {level}
          </Link>
        ))}
        <Link
          href={keep(query, { beginner: "1" })}
          className="rounded-full border border-border px-3 py-1"
        >
          Beginner-friendly
        </Link>
        {durations.map((bucket) => (
          <Link
            key={bucket.id}
            href={keep(query, { duration: bucket.id })}
            className="rounded-full border border-border px-3 py-1"
          >
            {bucket.label}
          </Link>
        ))}
        {skills.map((skill) => (
          <Link
            key={skill}
            href={keep(query, { skill })}
            className="rounded-full border border-border px-3 py-1"
          >
            {skill}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href={keep(query, { sort: "alpha" })}
          className="underline-offset-4 hover:underline"
        >
          Alphabetical
        </Link>
        <Link
          href={keep(query, { sort: "recent" })}
          className="underline-offset-4 hover:underline"
        >
          Recently added
        </Link>
        <Link
          href={keep(query, { sort: "short" })}
          className="underline-offset-4 hover:underline"
        >
          Shorter plan
        </Link>
      </div>
      {!query.q &&
      !query.category &&
      !query.difficulty &&
      !query.beginner &&
      !query.duration &&
      !query.skill ? (
        <>
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-semibold">Featured paths</h2>
            <p className="text-sm text-muted-foreground">
              Chosen because a full plan is written, not because of student counts.
            </p>
            <ul className="grid gap-4 md:grid-cols-2">
              {featured.map((roadmap) => (
                <li key={roadmap.slug}>
                  <CareerRoadmapCard roadmap={roadmap} />
                </li>
              ))}
            </ul>
          </section>
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-semibold">Beginner-friendly</h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {beginners.map((roadmap) => (
                <li key={roadmap.slug}>
                  <CareerRoadmapCard roadmap={roadmap} />
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">Published plans</h2>
        {roadmaps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No published roadmap matches these filters.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {roadmaps.map((roadmap) => (
              <li key={roadmap.slug}>
                <CareerRoadmapCard roadmap={roadmap} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-semibold">Not published yet</h2>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {unavailable.map((item) => (
            <li key={item.slug}>
              <Link
                className="text-primary underline-offset-4 hover:underline"
                href={`/roadmaps/${item.slug}`}
              >
                {item.title}
              </Link>{" "}
              <span className="text-muted-foreground">· {item.category}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
