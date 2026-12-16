import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE } from "@/lib/admin/http";
import { readActor, type AdminActor } from "@/services/admin-auth";

export async function requirePageAdmin(): Promise<AdminActor> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  const admin = await readActor(token);
  if (!admin) redirect(token ? "/admin/login?expired=1" : "/admin/login");
  if (admin.mustChangePassword) redirect("/admin/login?change=1");
  return admin;
}
