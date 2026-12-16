import { provisionAdmin } from "../src/services/admin-provision";
import { loadLocalEnv } from "./lib/load-env";

loadLocalEnv();

const mode = process.argv[2];

if (mode !== "create" && mode !== "recover") {
  console.error("Use npm run admin:create or npm run admin:recover.");
  process.exit(1);
}

provisionAdmin(mode)
  .then((result) => {
    const next = "The password is temporary and must be changed at the next sign-in.";
    console.log(
      mode === "create"
        ? `Created a super admin for ${result.email}. ${next}`
        : `Reset the password for ${result.email}. Existing sessions were signed out. ${next}`,
    );
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "The admin command failed.");
    process.exit(1);
  });
