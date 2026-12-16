import { Suspense } from "react";

import { McqAnalytics } from "@/components/practice/mcq-analytics";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readQuestionBank } from "@/services/practice";

export const metadata = { title: "MCQ bank" };

async function McqBody() {
  const bank = await readQuestionBank({});
  return (
    <Container className="py-8">
      <McqAnalytics outline={bank.outline} />
    </Container>
  );
}

export default function McqPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Question bank"
        title="MCQ practice"
        description="Choose a subject, topic, or preparation mode. Correct answers are checked on the server."
      />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading questions…</Container>}>
        <McqBody />
      </Suspense>
    </main>
  );
}
