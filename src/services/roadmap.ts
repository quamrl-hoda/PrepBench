import { getMongoUri } from "@/config/env";
import { getRoadmapSnapshot } from "@/data/roadmaps";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CareerRoadmapModel } from "@/models/career-roadmap";
import {
  catalogForCategory,
  listRoadmaps,
  type RoadmapListQuery,
} from "@/services/roadmap-query";
import type { CareerRoadmapRecord, RoadmapSnapshot } from "@/types/roadmap";

async function loadDatabase(): Promise<RoadmapSnapshot | null> {
  if (!getMongoUri()) return null;
  await connectToDatabase();
  const count = await CareerRoadmapModel.countDocuments({ status: "published" });
  if (count === 0) return null;
  const bundled = getRoadmapSnapshot();
  const docs = await CareerRoadmapModel.find({ status: "published" }).lean();
  const roadmaps = docs as unknown as CareerRoadmapRecord[];
  return { categories: bundled.categories, catalog: bundled.catalog, roadmaps };
}

export async function loadRoadmaps() {
  try {
    const database = await loadDatabase();
    if (database) return database;
  } catch {
    // A missing database falls back to the bundled paths.
  }
  return getRoadmapSnapshot();
}

export async function readRoadmapHome(query: RoadmapListQuery) {
  const snapshot = await loadRoadmaps();
  return {
    categories: snapshot.categories,
    catalog: catalogForCategory(snapshot, query.category),
    roadmaps: listRoadmaps(snapshot, query),
    all: snapshot.roadmaps,
  };
}

export async function readRoadmap(slug: string) {
  const snapshot = await loadRoadmaps();
  const roadmap = snapshot.roadmaps.find(
    (item) => item.slug === slug && item.status === "published",
  );
  const card = snapshot.catalog.find((item) => item.slug === slug);
  return { roadmap: roadmap ?? null, card: card ?? null };
}
