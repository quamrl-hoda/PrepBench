import { DashboardProvider } from "@/components/dashboard/dashboard-context";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { readDashboardCatalog } from "@/services/dashboard";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const catalog = await readDashboardCatalog();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:px-6">
      <DashboardSidebar />
      <DashboardProvider catalog={catalog}>
        <div className="min-w-0 flex-1">{children}</div>
      </DashboardProvider>
    </div>
  );
}
