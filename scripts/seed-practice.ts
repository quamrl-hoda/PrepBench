import { loadLocalEnv } from "./lib/load-env";
import { seedPractice } from "./lib/seed-practice";

loadLocalEnv();

seedPractice()
  .then(() => {
    console.log("Seeded exercises, test cases, questions, and quizzes.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
