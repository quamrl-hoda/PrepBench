import { loadLocalEnv } from "./lib/load-env";
import { seedInterview } from "./lib/seed-interview";

loadLocalEnv();

seedInterview()
  .then(() => {
    console.log("Seeded interview categories, questions, and roles.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
