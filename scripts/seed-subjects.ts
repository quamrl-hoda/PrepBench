import { loadLocalEnv } from "./lib/load-env";
import { seedCurriculum } from "./lib/seed-snapshot";

loadLocalEnv();

seedCurriculum({ categories: true, subjectRecords: true })
  .then(() => {
    console.log("Seeded categories and subject records.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
