import { InterviewAnalytics } from "@/components/dashboard/interview-analytics";

export const metadata = { title: "Interview analytics" };

export default function InterviewsDashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-semibold">Interviews</h1>
      <InterviewAnalytics />
    </div>
  );
}
