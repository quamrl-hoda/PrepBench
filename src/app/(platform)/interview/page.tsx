import { Suspense } from "react";

import { InterviewDashboard } from "@/components/interview/interview-dashboard";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readInterviewHome, readInterviewQuestions } from "@/services/interview";

export const metadata = { title: "Interview preparation" };

async function InterviewBody() {
  const home = await readInterviewHome();
  const questions = await readInterviewQuestions({});
  return (
    <Container className="py-8">
      <InterviewDashboard
        categories={home.categories}
        roles={home.roles}
        total={home.outline.total}
        catalog={questions.map((question) => ({
          slug: question.slug,
          title: question.title,
          subjectSlug: question.subjectSlug,
          subjectTitle: question.subjectTitle,
        }))}
      />
    </Container>
  );
}

export default function InterviewPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Prepare"
        title="Interview preparation"
        description="Study published questions, practise your own wording, and run a mock interview on this browser. Counts on this page come from questions you mark, not from other students."
      />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading interview preparation…</Container>}>
        <InterviewBody />
      </Suspense>
    </main>
  );
}
