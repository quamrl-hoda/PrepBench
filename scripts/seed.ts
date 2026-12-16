import { loadLocalEnv } from "./lib/load-env";
import { seedCurriculum } from "./lib/seed-snapshot";

loadLocalEnv();

seedCurriculum({
  categories: true,
  subjectRecords: true,
  syllabusSlugs: ["python", "java", "sql", "dsa"],
})
  .then(() => {
    console.log("Seeded categories, subjects, and the Python, Java, SQL, and DSA syllabi.");
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
