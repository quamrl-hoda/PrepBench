import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readExercise } from "@/services/practice";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const exercise = await readExercise(slug);
    if (!exercise) return apiNotFound("Exercise not found.");
    return apiOk(exercise);
  } catch (error) {
    return apiError(error);
  }
}
