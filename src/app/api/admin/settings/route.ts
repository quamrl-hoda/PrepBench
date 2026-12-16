import { adminJson } from "@/lib/admin/http";
import { readSecuritySettings, requireRequestAdmin } from "@/services/admin-auth";

export async function GET(request: Request) {
  return adminJson(async () => {
    const { admin } = await requireRequestAdmin(request, { action: "manage_settings" });
    return readSecuritySettings(admin);
  });
}
