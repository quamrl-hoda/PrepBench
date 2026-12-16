import { apiError, apiOk } from "@/lib/api-response";
import { readInterviewQuestions } from "@/services/interview";
import { interviewListQuerySchema } from "@/validations/interview";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = interviewListQuerySchema.parse({
      subject: url.searchParams.get("subject") ?? undefined,
      topic: url.searchParams.get("topic") ?? undefined,
      difficulty: url.searchParams.get("difficulty") ?? undefined,
      questionType: url.searchParams.get("questionType") ?? undefined,
      q: url.searchParams.get("q") ?? undefined,
      dsaArea: url.searchParams.get("dsaArea") ?? undefined,
    });
    return apiOk(await readInterviewQuestions(query));
  } catch (error) {
    return apiError(error);
  }
}
