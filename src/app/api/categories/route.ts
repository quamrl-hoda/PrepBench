import { apiError, apiOk } from "@/lib/api-response";
import { readCategories } from "@/services/curriculum";

export async function GET() {
  try {
    const result = await readCategories();
    return apiOk(result.data, { source: result.source });
  } catch (error) {
    return apiError(error);
  }
}
