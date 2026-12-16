import { apiError, apiOk } from "@/lib/api-response";
import { readPracticeHome } from "@/services/practice";

export async function GET() {
  try {
    const home = await readPracticeHome();
    return apiOk(
      { summary: home.summary, exercises: home.exercises, bank: home.bank },
      { source: home.source },
    );
  } catch (error) {
    return apiError(error);
  }
}
