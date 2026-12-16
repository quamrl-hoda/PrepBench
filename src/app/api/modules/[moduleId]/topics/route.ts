import { apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { readModuleTopics } from "@/services/curriculum";

type Context = { params: Promise<{ moduleId: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { moduleId } = await context.params;
    const result = await readModuleTopics(decodeURIComponent(moduleId));
    if (!result.data) return apiNotFound("Module not found.");
    return apiOk(result.data.module.topics, {
      source: result.source,
      subjectSlug: result.data.subjectSlug,
      module: {
        id: result.data.module.id,
        slug: result.data.module.slug,
        title: result.data.module.title,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
