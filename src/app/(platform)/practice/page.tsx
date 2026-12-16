import { PracticeHub } from "@/components/practice/practice-hub";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Drills"
        title="Practice"
        description="Answer multiple-choice questions locally—scores update as you select options."
      />
      <PracticeHub />
    </main>
  );
}