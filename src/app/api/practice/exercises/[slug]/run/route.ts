import { NextResponse } from "next/server";

import { apiBadRequest, apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { runExercise } from "@/lib/execute-exercise";
import { rateLimit } from "@/lib/rate-limit";
import { readExerciseForRun } from "@/services/practice";
import { runBodySchema } from "@/validations/practice";

type Context = { params: Promise<{ slug: string }> };

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function POST(request: Request, context: Context) {
  try {
    const limit = rateLimit(`run:${clientKey(request)}`, 10, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { ok: false, error: { code: "rate_limited", message: "Too many runs. Wait a minute and try again." } },
        { status: 429 },
      );
    }
    const { slug } = await context.params;
    const loaded = await readExerciseForRun(slug);
    if (!loaded) return apiNotFound("Exercise not found.");
    const body = runBodySchema.parse(await request.json());
    const report = await runExercise({
      exercise: loaded.exercise,
      cases: loaded.cases,
      language: body.language,
      source: body.source,
      stdin: body.stdin,
      samplesOnly: true,
    });
    return apiOk(report);
  } catch (error) {
    if (error instanceof SyntaxError) return apiBadRequest("Send JSON.");
    return apiError(error);
  }
}
