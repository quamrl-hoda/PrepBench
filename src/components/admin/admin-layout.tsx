import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Container } from "@/components/shared/container";
import type { AdminActor } from "@/services/admin-auth";

export function AdminLayout({
  admin,
  children,
}: {
  admin: AdminActor;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AdminHeader name={admin.name} email={admin.email} role={admin.role} />
      <Container className="grid flex-1 gap-6 py-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <AdminSidebar role={admin.role} />
        <div className="min-w-0">{children}</div>
      </Container>
    </div>
  );
}
