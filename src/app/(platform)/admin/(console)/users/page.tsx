import { Suspense } from "react";
import { redirect } from "next/navigation";

import { UsersPanel } from "@/components/admin/users-panel";
import { requirePageAdmin } from "@/lib/admin/page-session";
import { canPerform } from "@/lib/admin/permissions";
import { listUsers } from "@/services/admin-auth";

export const metadata = { title: "Admin users" };

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Loading staff accounts…</p>
      }
    >
      <UsersScreen />
    </Suspense>
  );
}

async function UsersScreen() {
  const admin = await requirePageAdmin();
  if (!canPerform(admin.role, "manage_users")) redirect("/admin/unauthorized");
  const users = await listUsers(admin);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      <p className="text-sm text-muted-foreground">
        New passwords are temporary. The person must change theirs before using the
        staff area.
      </p>
      <UsersPanel users={users} />
    </div>
  );
}
