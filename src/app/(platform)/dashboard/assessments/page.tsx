import { MCQAnalytics } from "@/components/dashboard/mcq-analytics";
import { QuizHistory } from "@/components/dashboard/quiz-history";

export const metadata = { title: "Assessment analytics" };

export default function AssessmentsDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-semibold">Assessments</h1>
      <MCQAnalytics />
      <QuizHistory />
    </div>
  );
}
