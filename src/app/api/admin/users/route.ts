import { adminJson } from "@/lib/admin/http";
import {
  createManagedUser,
  listUsers,
  requireRequestAdmin,
} from "@/services/admin-auth";

export async function GET(request: Request) {
  return adminJson(async () => {
    const { admin } = await requireRequestAdmin(request, { action: "manage_users" });
    return listUsers(admin);
  });
}

export async function POST(request: Request) {
  return adminJson(async () => {
    const { admin } = await requireRequestAdmin(request, {
      mutate: true,
      action: "manage_users",
    });
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    return createManagedUser(admin, {
      email: body?.email,
      name: body?.name,
      password: body?.password,
      role: body?.role,
      categorySlugs: body?.categorySlugs,
    });
  }, 201);
}
