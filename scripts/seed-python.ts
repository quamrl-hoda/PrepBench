import { loadLocalEnv } from "./lib/load-env";
import { seedNamedSubject } from "./lib/seed-snapshot";

loadLocalEnv();

seedNamedSubject("python")
  .then(() => {
    console.log("Seeded the Python curriculum.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
