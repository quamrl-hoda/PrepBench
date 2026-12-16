import { adminJson } from "@/lib/admin/http";
import { requireRequestAdmin, updateManagedUser } from "@/services/admin-auth";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  return adminJson(async () => {
    const { admin } = await requireRequestAdmin(request, {
      mutate: true,
      action: "manage_users",
    });
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    return updateManagedUser(admin, id, {
      name: body?.name,
      role: body?.role,
      categorySlugs: body?.categorySlugs,
      disabled: body?.disabled,
      password: body?.password,
    });
  });
}
