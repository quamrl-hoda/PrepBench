import { NextResponse } from "next/server";

import { apiBadRequest, apiError, apiNotFound } from "@/lib/api-response";
import { getInterviewLlmConfig } from "@/config/env";
import { interviewClientId, withClientCookie } from "@/lib/interview-client";
import { evaluateAnswer } from "@/lib/interview-llm";
import { rateLimit } from "@/lib/rate-limit";
import { readInterviewQuestion } from "@/services/interview";
import { evaluateBodySchema } from "@/validations/interview";

export async function GET() {
  return NextResponse.json({ ok: true, data: { configured: Boolean(getInterviewLlmConfig()) } });
}

export async function POST(request: Request) {
  try {
    const client = interviewClientId(request);
    const limit = rateLimit(`interview:${client.id}`, 8, 60_000);
    if (!limit.ok) {
      return withClientCookie(
        NextResponse.json(
          { ok: false, error: { code: "rate_limited", message: "Too many reviews. Wait a minute and try again." } },
          { status: 429 },
        ),
        client.cookie,
      );
    }
    const body = evaluateBodySchema.parse(await request.json());
    const question = await readInterviewQuestion(body.questionSlug);
    if (!question) return withClientCookie(apiNotFound("Question not found."), client.cookie);
    const result = await evaluateAnswer({
      question: question.questionText,
      referenceAnswer: question.answer,
      submittedAnswer: body.answer,
    });
    if (!result.ok) {
      return withClientCookie(
        NextResponse.json({ ok: false, error: { code: "not_configured", message: result.message } }, { status: 503 }),
        client.cookie,
      );
    }
    return withClientCookie(NextResponse.json({ ok: true, data: result.evaluation }), client.cookie);
  } catch (error) {
    if (error instanceof SyntaxError) return apiBadRequest("Send JSON.");
    return apiError(error);
  }
}
