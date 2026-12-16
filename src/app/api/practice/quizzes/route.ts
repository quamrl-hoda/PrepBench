import { apiError, apiOk } from "@/lib/api-response";
import { readQuizzes } from "@/services/practice";

export async function GET() {
  try {
    return apiOk(await readQuizzes());
  } catch (error) {
    return apiError(error);
  }
}
