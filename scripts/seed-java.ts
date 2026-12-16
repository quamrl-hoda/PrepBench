import { loadLocalEnv } from "./lib/load-env";
import { seedNamedSubject } from "./lib/seed-snapshot";

loadLocalEnv();

seedNamedSubject("java")
  .then(() => {
    console.log("Seeded the Java curriculum.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
