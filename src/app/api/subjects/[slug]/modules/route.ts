import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readModules } from "@/services/curriculum";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const result = await readModules(slug);
    if (!result.data) return apiNotFound("Subject not found.");
    return apiOk(result.data, { source: result.source });
  } catch (error) {
    return apiError(error);
  }
}
