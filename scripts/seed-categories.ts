import { loadLocalEnv } from "./lib/load-env";
import { seedCurriculum } from "./lib/seed-snapshot";

loadLocalEnv();

seedCurriculum({ categories: true })
  .then(() => {
    console.log("Seeded categories.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
