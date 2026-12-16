import { NextResponse } from "next/server";

import { apiBadRequest, apiError } from "@/lib/api-response";
import { getInterviewLlmConfig } from "@/config/env";
import { interviewClientId, withClientCookie } from "@/lib/interview-client";
import { rateLimit } from "@/lib/rate-limit";
import { resumeBodySchema } from "@/validations/interview";

const skillWords = [
  "python",
  "java",
  "sql",
  "javascript",
  "typescript",
  "react",
  "node",
  "mongodb",
  "docker",
  "git",
  "machine learning",
  "pandas",
];

export async function POST(request: Request) {
  try {
    const client = interviewClientId(request);
    const limit = rateLimit(`resume:${client.id}`, 6, 60_000);
    if (!limit.ok) {
      return withClientCookie(
        NextResponse.json(
          { ok: false, error: { code: "rate_limited", message: "Too many resume reviews. Wait a minute." } },
          { status: 429 },
        ),
        client.cookie,
      );
    }
    const body = resumeBodySchema.parse(await request.json());
    const config = getInterviewLlmConfig();
    if (!config) {
      return withClientCookie(
        NextResponse.json(
          {
            ok: false,
            error: {
              code: "not_configured",
              message: "Resume review by a model is not configured. The keyword list on the page stays on this browser.",
            },
          },
          { status: 503 },
        ),
        client.cookie,
      );
    }
    const found = skillWords.filter((word) => body.text.toLowerCase().includes(word));
    const response = await fetch(`${config.url}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        max_tokens: 500,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Return JSON with questions (string array, at most 5) an interviewer might ask about this resume, and unclear (string array) for statements that are vague. Do not invent employers or dates that are not in the text.",
          },
          { role: "user", content: body.text },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) {
      return withClientCookie(
        NextResponse.json(
          { ok: false, error: { code: "provider", message: `The model returned ${response.status}.` } },
          { status: 502 },
        ),
        client.cookie,
      );
    }
    const json = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = json.choices?.[0]?.message?.content;
    const parsed = text ? (JSON.parse(text) as { questions?: unknown; unclear?: unknown }) : {};
    const questions = Array.isArray(parsed.questions) ? parsed.questions.filter((item) => typeof item === "string").slice(0, 5) : [];
    const unclear = Array.isArray(parsed.unclear) ? parsed.unclear.filter((item) => typeof item === "string").slice(0, 5) : [];
    return withClientCookie(NextResponse.json({ ok: true, data: { questions, unclear, skills: found } }), client.cookie);
  } catch (error) {
    if (error instanceof SyntaxError) return apiBadRequest("Send JSON.");
    return apiError(error);
  }
}
