import { NextResponse } from "next/server";

import { AdminError } from "@/lib/admin/errors";
import { adminErrorResponse, applySessionCookies } from "@/lib/admin/http";
import { changePassword, requireRequestAdmin } from "@/services/admin-auth";

export async function POST(request: Request) {
  try {
    const { admin, token } = await requireRequestAdmin(request, {
      mutate: true,
      allowDuringPasswordChange: true,
    });
    const body = (await request.json().catch(() => null)) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    } | null;
    if (
      typeof body?.currentPassword !== "string" ||
      typeof body?.newPassword !== "string"
    ) {
      throw new AdminError(
        "Enter the current password and a new password.",
        400,
        "bad_request",
      );
    }
    const result = await changePassword(
      token,
      admin,
      body.currentPassword,
      body.newPassword,
    );
    const response = NextResponse.json({ ok: true, data: { admin: result.admin } });
    return applySessionCookies(response, result.token, result.csrf);
  } catch (error) {
    return adminErrorResponse(error);
  }
}
