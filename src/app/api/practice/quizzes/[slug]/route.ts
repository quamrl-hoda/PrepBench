import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readQuiz } from "@/services/practice";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const quiz = await readQuiz(slug);
    if (!quiz) return apiNotFound("Quiz not found.");
    return apiOk(quiz);
  } catch (error) {
    return apiError(error);
  }
}
