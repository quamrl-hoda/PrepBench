import { Suspense } from "react";

import { HRQuestionCard } from "@/components/interview/hr-question-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readInterviewQuestions } from "@/services/interview";

export const metadata = { title: "HR and behavioral interviews" };

async function HrBody() {
  const questions = await readInterviewQuestions({ subject: "hr" });
  const groups = [
    ["Personal introduction", ["hr-tell-me-about-yourself"]],
    ["Strengths and weaknesses", ["hr-strength", "hr-weakness"]],
    ["Situational questions", ["hr-challenge-star", "hr-mistake", "hr-pressure", "hr-deadlines"]],
    ["Teamwork", ["hr-team-project", "hr-disagreement", "hr-leadership"]],
    ["Career questions", ["hr-why-hire", "hr-five-years", "hr-salary"]],
  ] as const;
  return (
    <Container className="space-y-8 py-8">
      <section className="rounded-xl border border-border p-4 text-sm leading-6">
        <h2 className="font-heading text-lg font-semibold">STAR</h2>
        <p className="mt-2">When the question is about something you did, use four parts. Situation: where you were. Task: what was yours to do. Action: what you did, in order. Result: what changed, including what you would do differently.</p>
        <p className="mt-2 text-muted-foreground">The samples are illustrations. Replace them with your own project, course, or job. An interviewer can tell when a story is memorized and the details are not yours.</p>
      </section>
      {groups.map(([title, slugs]) => (
        <section key={title} className="space-y-3">
          <h2 className="font-heading text-xl font-semibold">{title}</h2>
          <div className="grid gap-4">
            {slugs.map((slug) => {
              const question = questions.find((item) => item.slug === slug);
              return question ? <HRQuestionCard key={slug} question={question} /> : null;
            })}
          </div>
        </section>
      ))}
    </Container>
  );
}

export default function HrPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="HR" title="HR and behavioral questions" description="Why the question is asked, a structure you can reuse, and a sample that is not a script." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading HR questions…</Container>}>
        <HrBody />
      </Suspense>
    </main>
  );
}
