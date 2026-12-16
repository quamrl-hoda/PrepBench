import { PracticeAnalytics } from "@/components/dashboard/practice-analytics";

export const metadata = { title: "Practice analytics" };

export default function PracticeDashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-semibold">Practice</h1>
      <PracticeAnalytics />
    </div>
  );
}
