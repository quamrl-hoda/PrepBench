import { Suspense } from "react";

import { ResultReader } from "@/components/practice/result-reader";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

type Props = { params: Promise<{ quizSlug: string }> };

async function ResultBody({ params }: { params: Promise<{ quizSlug: string }> }) {
  const { quizSlug } = await params;
  return <ResultReader storageKey={`prepbench.practice.quizResult.${quizSlug}`} />;
}

export default function QuizResultPage({ params }: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Result" title="Quiz result" description="Scores are calculated from the submitted answers. Nothing here is a sample score." />
      <Container className="py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading result…</p>}>
          <ResultBody params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
