import { apiError, apiOk } from "@/lib/api-response";
import { readExercises } from "@/services/practice";
import { exerciseListQuerySchema } from "@/validations/practice";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = exerciseListQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      difficulty: url.searchParams.get("difficulty") ?? undefined,
      subject: url.searchParams.get("subject") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
    });
    const exercises = await readExercises(query);
    return apiOk(exercises);
  } catch (error) {
    return apiError(error);
  }
}
