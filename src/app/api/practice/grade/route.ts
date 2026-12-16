import { apiBadRequest, apiError, apiOk } from "@/lib/api-response";
import { gradePublished } from "@/services/practice";
import { gradeBodySchema } from "@/validations/practice";

export async function POST(request: Request) {
  try {
    const body = gradeBodySchema.parse(await request.json());
    const graded = await gradePublished(body.answers);
    return apiOk(graded);
  } catch (error) {
    if (error instanceof SyntaxError) return apiBadRequest("Send JSON.");
    return apiError(error);
  }
}
