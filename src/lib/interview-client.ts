import { NextResponse } from "next/server";

const COOKIE = "pb_iv";

export function interviewClientId(request: Request): { id: string; cookie?: string } {
  const header = request.headers.get("cookie") ?? "";
  const match = header.match(/(?:^|; )pb_iv=([A-Za-z0-9]{16,64})/);
  if (match) return { id: match[1] };
  const id = crypto.randomUUID().replace(/-/g, "");
  return { id, cookie: `${COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400` };
}

export function withClientCookie(response: NextResponse, cookie?: string): NextResponse {
  if (cookie) response.headers.append("Set-Cookie", cookie);
  return response;
}
