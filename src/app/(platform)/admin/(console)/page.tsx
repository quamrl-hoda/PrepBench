import { Suspense } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAdmin } from "@/lib/admin/page-session";

export const metadata = { title: "Admin" };

export default function AdminHomePage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Opening the staff home…</p>
      }
    >
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  const admin = await requirePageAdmin();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff home</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>
          Signed in as {admin.name} ({admin.email}). Students are not signed in here,
          and this page does not show learner statistics.
        </p>
        {admin.role === "super_admin" ? (
          <p>
            You can manage staff accounts and review the security settings. Content
            editing is not part of this stage.
          </p>
        ) : (
          <p>
            Your role can edit permitted content when that tool is available. User
            management and security settings stay with a super admin.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
