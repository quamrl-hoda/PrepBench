import { Suspense } from "react";

import { MockInterviewSession } from "@/components/interview/mock-interview-session";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

type Props = { params: Promise<{ sessionId: string }> };

export const metadata = { title: "Mock interview session" };

async function SessionBody({ params }: Props) {
  const { sessionId } = await params;
  return (
    <Container className="py-8">
      <MockInterviewSession sessionId={sessionId} />
    </Container>
  );
}

export default function MockSessionPage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Mock" title="Mock interview" description="One question at a time while it is open. A submitted session stays on this browser as a review, without the timer." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading session…</Container>}>
        <SessionBody {...props} />
      </Suspense>
    </main>
  );
}
