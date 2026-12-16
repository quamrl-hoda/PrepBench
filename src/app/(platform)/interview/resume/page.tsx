import { ResumeQuestionGenerator } from "@/components/interview/resume-question-generator";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Resume preparation" };

export default function ResumePage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Resume" title="Resume-based preparation" description="The text stays in this page unless you choose to keep it on this browser. It is not uploaded to the database." />
      <Container className="py-8">
        <ResumeQuestionGenerator />
      </Container>
    </main>
  );
}
