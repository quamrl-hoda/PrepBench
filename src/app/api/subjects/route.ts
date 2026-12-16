import { apiError, apiOk } from "@/lib/api-response";
import { readSubjects } from "@/services/curriculum";
import { parseSearchParams, subjectListQuerySchema } from "@/validations/curriculum";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = subjectListQuerySchema.parse(parseSearchParams(url.searchParams));
    const result = await readSubjects(query);
    return apiOk(result.data, { ...result.meta, source: result.source });
  } catch (error) {
    return apiError(error);
  }
}
