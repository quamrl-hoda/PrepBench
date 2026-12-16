import { DashboardSettings } from "@/components/dashboard/dashboard-settings";

export const metadata = { title: "Dashboard settings" };

export default function DashboardSettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-semibold">Settings</h1>
      <DashboardSettings />
    </div>
  );
}
