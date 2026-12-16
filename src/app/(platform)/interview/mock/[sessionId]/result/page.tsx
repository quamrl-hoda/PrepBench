import { Suspense } from "react";

import { InterviewResult } from "@/components/interview/interview-result";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

type Props = { params: Promise<{ sessionId: string }> };

export const metadata = { title: "Interview result" };

async function ResultBody({ params }: Props) {
  const { sessionId } = await params;
  return (
    <Container className="py-8">
      <InterviewResult sessionId={sessionId} />
    </Container>
  );
}

export default function MockResultPage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Result" title="Interview result" description="Answered and unanswered counts are from this session. A score appears only from a model review or a self-rating." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading result…</Container>}>
        <ResultBody {...props} />
      </Suspense>
    </main>
  );
}
