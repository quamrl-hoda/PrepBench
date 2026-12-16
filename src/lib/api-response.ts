import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiOk<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return NextResponse.json(meta ? { ok: true, data, meta } : { ok: true, data }, { status });
}

export function apiError(error: unknown) {
  if (typeof error === "object" && error !== null && "digest" in error) {
    throw error;
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "invalid_query",
          message: error.issues[0]?.message ?? "Invalid query.",
        },
      },
      { status: 400 },
    );
  }

  console.error("Curriculum API failed.", error instanceof Error ? error.message : "unknown error");
  return NextResponse.json(
    { ok: false, error: { code: "internal_error", message: "Something went wrong." } },
    { status: 500 },
  );
}

export function apiNotFound(message: string) {
  return NextResponse.json({ ok: false, error: { code: "not_found", message } }, { status: 404 });
}

export function apiBadRequest(message: string) {
  return NextResponse.json({ ok: false, error: { code: "bad_request", message } }, { status: 400 });
}
