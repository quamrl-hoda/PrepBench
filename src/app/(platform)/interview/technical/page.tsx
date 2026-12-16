import Link from "next/link";
import { Suspense } from "react";

import { InterviewQuestionCard } from "@/components/interview/interview-question-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readInterviewHome, readInterviewQuestions } from "@/services/interview";
import { interviewListQuerySchema } from "@/validations/interview";

export const metadata = { title: "Technical interviews" };

type Search = { subject?: string; topic?: string; difficulty?: string; questionType?: string };

function chip(href: string, label: string, active: boolean) {
  return (
    <Link
      href={href}
      className={active ? "rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground" : "rounded-full border border-border px-3 py-1 text-sm"}
    >
      {label}
    </Link>
  );
}

async function TechnicalBody({ searchParams }: { searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const parsed = interviewListQuerySchema.safeParse({
    subject: raw.subject,
    topic: raw.topic,
    difficulty: raw.difficulty,
    questionType: raw.questionType,
  });
  const query = parsed.success ? parsed.data : {};
  const home = await readInterviewHome();
  const questions = (await readInterviewQuestions({ ...query, subject: query.subject === "hr" ? undefined : query.subject })).filter((item) => item.subjectSlug !== "hr");
  const subjects = home.outline.subjects.filter((item) => item.count > 0);
  function href(patch: { subject?: string; difficulty?: string; questionType?: string }, clear: Array<"subject" | "difficulty" | "questionType"> = []) {
    const next = new URLSearchParams();
    const merged = {
      subject: clear.includes("subject") ? undefined : query.subject,
      difficulty: clear.includes("difficulty") ? undefined : query.difficulty,
      questionType: clear.includes("questionType") ? undefined : query.questionType,
      ...patch,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value && value !== "hr") next.set(key, value);
    }
    const text = next.toString();
    return text ? `/interview/technical?${text}` : "/interview/technical";
  }

  return (
    <Container className="space-y-6 py-8">
      <div className="flex flex-wrap gap-2">
        {chip(href({}, ["subject"]), "All subjects", !query.subject)}
        {subjects.map((subject) => chip(`/interview/questions/${subject.slug}`, `${subject.title} (${subject.count})`, query.subject === subject.slug))}
      </div>
      <div className="flex flex-wrap gap-2">
        {chip(href({}, ["difficulty"]), "Any difficulty", !query.difficulty)}
        {home.outline.difficulties.map((difficulty) => chip(href({ difficulty }), difficulty, query.difficulty === difficulty))}
      </div>
      <div className="flex flex-wrap gap-2">
        {chip(href({}, ["questionType"]), "Any type", !query.questionType)}
        {home.outline.types.filter((type) => type !== "behavioral" && type !== "situational").map((type) => chip(href({ questionType: type }), type, query.questionType === type))}
      </div>
      {questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No published technical question matches these filters.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {questions.map((question) => (
            <li key={question.slug}>
              <InterviewQuestionCard {...question} />
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}

export default function TechnicalPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Technical" title="Technical question bank" description="Filter the published bank. Subjects without a question yet are listed on their own page with an empty state." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading questions…</Container>}>
        <TechnicalBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
