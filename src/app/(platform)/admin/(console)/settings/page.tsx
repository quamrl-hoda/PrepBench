import { Suspense } from "react";
import { redirect } from "next/navigation";

import { SettingsPanel } from "@/components/admin/settings-panel";
import { requirePageAdmin } from "@/lib/admin/page-session";
import { canPerform } from "@/lib/admin/permissions";
import { readSecuritySettings } from "@/services/admin-auth";

export const metadata = { title: "Admin settings" };

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Loading security settings…</p>
      }
    >
      <SettingsScreen />
    </Suspense>
  );
}

async function SettingsScreen() {
  const admin = await requirePageAdmin();
  if (!canPerform(admin.role, "manage_settings")) redirect("/admin/unauthorized");
  const settings = await readSecuritySettings(admin);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <SettingsPanel settings={settings} />
    </div>
  );
}
