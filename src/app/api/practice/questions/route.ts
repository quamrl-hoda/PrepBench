import { apiError, apiOk } from "@/lib/api-response";
import { readQuestionBank } from "@/services/practice";
import { questionListQuerySchema } from "@/validations/practice";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = questionListQuerySchema.parse({
      subject: url.searchParams.get("subject") ?? undefined,
      module: url.searchParams.get("module") ?? undefined,
      topic: url.searchParams.get("topic") ?? undefined,
      difficulty: url.searchParams.get("difficulty") ?? undefined,
      tag: url.searchParams.get("tag") ?? undefined,
      mode: url.searchParams.get("mode") ?? undefined,
      count: url.searchParams.get("count") ?? undefined,
    });
    const bank = await readQuestionBank(query);
    return apiOk(bank.questions, { source: bank.source, outline: bank.outline });
  } catch (error) {
    return apiError(error);
  }
}
