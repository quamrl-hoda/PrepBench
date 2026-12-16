import { loadLocalEnv } from "./lib/load-env";
import { seedRoadmaps } from "./lib/seed-roadmaps";

loadLocalEnv();

seedRoadmaps()
  .then(() => {
    console.log("Seeded career roadmaps.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
