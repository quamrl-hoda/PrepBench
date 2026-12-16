import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readCategory } from "@/services/curriculum";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const result = await readCategory(slug);
    if (!result.data) return apiNotFound("Category not found.");
    return apiOk(result.data, { source: result.source });
  } catch (error) {
    return apiError(error);
  }
}
