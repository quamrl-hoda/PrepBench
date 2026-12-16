import { NextResponse } from "next/server";

import { AdminError } from "@/lib/admin/errors";
import { adminErrorResponse, applySessionCookies, sameOrigin } from "@/lib/admin/http";
import { loginAdmin } from "@/services/admin-auth";

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request))
      throw new AdminError("This request was refused.", 403, "forbidden");
    const body = (await request.json().catch(() => null)) as {
      email?: unknown;
      password?: unknown;
    } | null;
    const email = typeof body?.email === "string" ? body.email : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const result = await loginAdmin(email, password);
    const response = NextResponse.json({ ok: true, data: { admin: result.admin } });
    return applySessionCookies(response, result.token, result.csrf);
  } catch (error) {
    return adminErrorResponse(error);
  }
}
