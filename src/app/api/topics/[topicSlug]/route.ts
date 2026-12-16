import { apiBadRequest, apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readTopic } from "@/services/curriculum";
import { parseSearchParams, topicLookupQuerySchema } from "@/validations/curriculum";

type Context = { params: Promise<{ topicSlug: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const { topicSlug } = await context.params;
    const url = new URL(request.url);
    const query = topicLookupQuerySchema.parse(parseSearchParams(url.searchParams));
    const result = await readTopic(topicSlug, query.subject);
    if (result.data && "error" in result.data) {
      return apiBadRequest("That topic slug exists in more than one subject. Pass ?subject=.");
    }
    if (!result.data) return apiNotFound("Topic not found.");
    return apiOk(result.data, { source: result.source });
  } catch (error) {
    return apiError(error);
  }
}
