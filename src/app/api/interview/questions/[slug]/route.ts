import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readInterviewQuestion } from "@/services/interview";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const question = await readInterviewQuestion(slug);
    if (!question) return apiNotFound("Question not found.");
    return apiOk(question);
  } catch (error) {
    return apiError(error);
  }
}
