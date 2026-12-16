import { apiError, apiOk } from "@/lib/api-response";
import { readMockSelection } from "@/services/interview";
import { mockQuerySchema } from "@/validations/interview";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = mockQuerySchema.parse({
      role: url.searchParams.get("role") ?? undefined,
      kind: url.searchParams.get("kind") ?? undefined,
      difficulty: url.searchParams.get("difficulty") ?? undefined,
      count: url.searchParams.get("count") ?? undefined,
    });
    const questions = await readMockSelection({
      roleSlug: query.role,
      kind: query.kind,
      difficulty: query.difficulty,
      count: query.count,
    });
    return apiOk(questions);
  } catch (error) {
    return apiError(error);
  }
}
