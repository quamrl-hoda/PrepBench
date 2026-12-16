"use client";

import { ActivityCalendar } from "@/components/dashboard/activity-calendar";
import { DashboardBars } from "@/components/dashboard/dashboard-bars";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { RecentActivityList } from "@/components/dashboard/recent-activity-list";

export default function ActivityDashboardPage() {
  const { week, today } = useDashboard();
  const todayCount = week.find((day) => day.day === today)?.count ?? 0;
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-semibold">Activity</h1>
      <p className="text-sm text-muted-foreground">
        Today’s saved actions: {today ? todayCount : "—"}.
      </p>
      <DashboardBars
        label="Actions on each of the last seven local days"
        items={week.map((day) => ({ name: day.day.slice(5), value: day.count }))}
      />
      <ActivityCalendar />
      <RecentActivityList />
    </div>
  );
}
