import { NextResponse } from "next/server";

import { AdminError } from "@/lib/admin/errors";
import { apiError, apiOk } from "@/lib/api-response";

export const SESSION_COOKIE = "pb_admin";
export const CSRF_COOKIE = "pb_admin_csrf";
export const SESSION_SECONDS = 12 * 60 * 60;

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  const parts = header.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${name}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.slice(name.length + 1));
  return /^[a-f0-9]{64}$/.test(value) ? value : null;
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const host = request.headers.get("host") ?? new URL(request.url).host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function applySessionCookies(
  response: NextResponse,
  token: string,
  csrf: string,
  secure = process.env.NODE_ENV === "production",
): NextResponse {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  response.cookies.set(CSRF_COOKIE, csrf, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}

export function clearSessionCookies(
  response: NextResponse,
  secure = process.env.NODE_ENV === "production",
): NextResponse {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(CSRF_COOKIE, "", {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  return response;
}

export function adminErrorResponse(error: unknown) {
  if (error instanceof AdminError) {
    return NextResponse.json(
      { ok: false, error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }
  return apiError(error);
}

export async function adminJson(work: () => Promise<unknown>, status = 200) {
  try {
    return apiOk(await work(), undefined, status);
  } catch (error) {
    return adminErrorResponse(error);
  }
}
