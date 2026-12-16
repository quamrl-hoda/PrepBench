import { NextResponse } from "next/server";

import { adminErrorResponse, clearSessionCookies } from "@/lib/admin/http";
import { logoutAdmin, requireRequestAdmin } from "@/services/admin-auth";

export async function POST(request: Request) {
  try {
    const { admin, token } = await requireRequestAdmin(request, {
      mutate: true,
      allowDuringPasswordChange: true,
    });
    await logoutAdmin(token, admin);
    return clearSessionCookies(
      NextResponse.json({ ok: true, data: { signedOut: true } }),
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}
