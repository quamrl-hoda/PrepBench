import { Suspense } from "react";

import { AdminLayout } from "@/components/admin/admin-layout";
import { requirePageAdmin } from "@/lib/admin/page-session";

export default function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-8 text-sm text-muted-foreground">
          Checking the staff session…
        </p>
      }
    >
      <AdminConsoleGate>{children}</AdminConsoleGate>
    </Suspense>
  );
}

async function AdminConsoleGate({ children }: { children: React.ReactNode }) {
  const admin = await requirePageAdmin();
  return <AdminLayout admin={admin}>{children}</AdminLayout>;
}
