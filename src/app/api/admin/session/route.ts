import { adminJson } from "@/lib/admin/http";
import { requireRequestAdmin } from "@/services/admin-auth";

export async function GET(request: Request) {
  return adminJson(async () => {
    const { admin } = await requireRequestAdmin(request, {
      allowDuringPasswordChange: true,
    });
    return { admin };
  });
}
