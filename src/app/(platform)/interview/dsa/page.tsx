import Link from "next/link";
import { Suspense } from "react";

import { InterviewQuestionCard } from "@/components/interview/interview-question-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { dsaAreas } from "@/data/interview/roles";
import { readInterviewQuestions } from "@/services/interview";

export const metadata = { title: "DSA interviews" };

async function DsaBody({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  const questions = await readInterviewQuestions({ subject: "dsa", dsaArea: area });
  return (
    <Container className="space-y-8 py-8">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {dsaAreas.map((item) => (
          <li key={item.slug} className="rounded-xl border border-border p-3 text-sm">
            <Link className="font-medium text-primary underline-offset-4 hover:underline" href={`/interview/dsa?area=${item.slug}`}>{item.label}</Link>
            <p className="mt-2 text-muted-foreground">
              {item.topicSlug ? <Link href={`/learn/dsa/${item.topicSlug}`}>Lesson</Link> : "No published lesson for this area yet."}
              {" · "}
              {item.exerciseSlug ? <Link href={`/practice/${item.exerciseSlug}`}>Exercise</Link> : "No published exercise yet."}
            </p>
          </li>
        ))}
      </ul>
      {questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No published interview write-up for this area yet. Use the lesson or exercise link when one is listed.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {questions.map((question) => <li key={question.slug}><InterviewQuestionCard {...question} /></li>)}
        </ul>
      )}
    </Container>
  );
}

export default function DsaPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="DSA" title="DSA interview preparation" description="Areas link to a lesson or a practice exercise only when that page exists. Interview write-ups are separate from the coding exercises." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading DSA questions…</Container>}>
        <DsaBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
