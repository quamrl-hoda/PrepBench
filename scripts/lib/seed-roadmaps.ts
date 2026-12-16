import { getRoadmapSnapshot } from "../../src/data/roadmaps";
import { connectToDatabase } from "../../src/lib/db/mongoose";
import { CareerRoadmapModel } from "../../src/models/career-roadmap";

export async function seedRoadmaps(): Promise<void> {
  const snapshot = getRoadmapSnapshot();
  await connectToDatabase();
  for (const roadmap of snapshot.roadmaps) {
    await CareerRoadmapModel.findOneAndUpdate(
      { slug: roadmap.slug },
      { $set: roadmap },
      { upsert: true },
    );
  }
}
