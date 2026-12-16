import { Suspense } from "react";

import { AssessmentPlayer } from "@/components/practice/assessment-player";
import { Container } from "@/components/shared/container";
import { readQuestionBank } from "@/services/practice";
import { questionListQuerySchema } from "@/validations/practice";

type Search = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function SessionBody({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const parsed = questionListQuerySchema.safeParse({
    subject: first(params.subject),
    module: first(params.module),
    topic: first(params.topic),
    difficulty: first(params.difficulty),
    mode: first(params.mode),
    count: first(params.count),
  });
  const query = parsed.success ? parsed.data : { count: 5 };
  const bank = await readQuestionBank(query);
  const timed = first(params.timed) === "1" || query.mode === "timed";
  const count = bank.questions.length;
  return (
    <Container className="py-8">
      <AssessmentPlayer
        title="MCQ practice"
        questions={bank.questions}
        timed={timed}
        durationSeconds={timed ? Math.max(60, count * 60) : null}
        submitAllUrl={null}
        resultStorageKey="prepbench.practice.mcqResult"
        resultHref="/practice/mcq/result"
        retryHref="/practice/mcq"
      />
    </Container>
  );
}

export default function McqSessionPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading questions…</Container>}>
        <SessionBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
