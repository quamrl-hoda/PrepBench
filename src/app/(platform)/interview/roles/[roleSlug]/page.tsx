import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InterviewQuestionCard } from "@/components/interview/interview-question-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { getInterviewSnapshot } from "@/data/interview";
import { getPracticeSnapshot } from "@/data/practice";
import { readRole } from "@/services/interview";

type Props = { params: Promise<{ roleSlug: string }> };

export function generateStaticParams() {
  return getInterviewSnapshot().roles.map((role) => ({ roleSlug: role.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { roleSlug } = await params;
  const role = getInterviewSnapshot().roles.find((item) => item.slug === roleSlug);
  return { title: role?.name ?? "Role" };
}

async function RoleBody({ params }: Props) {
  const { roleSlug } = await params;
  const loaded = await readRole(roleSlug);
  if (!loaded) notFound();
  const { role, questions, subjects } = loaded;
  const exerciseTitle = new Map(getPracticeSnapshot().exercises.map((item) => [item.slug, item.title]));
  const technical = questions.filter((item) => item.subjectSlug !== "hr" && item.questionType !== "coding");
  const coding = questions.filter((item) => item.questionType === "coding");
  const hr = questions.filter((item) => item.subjectSlug === "hr");
  return (
    <>
      <PageHeader eyebrow="Role" title={role.name} description={role.description} />
      <Container className="space-y-8 py-8">
        <section>
          <h2 className="font-heading text-lg font-semibold">Required skills</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{role.requiredSkills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
        </section>
        <section>
          <h2 className="font-heading text-lg font-semibold">Core concepts</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{role.preparationTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        </section>
        <section>
          <h2 className="font-heading text-lg font-semibold">Learning modules</h2>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {subjects.map((subject) => <li key={subject.slug}><Link className="text-primary underline-offset-4 hover:underline" href={`/learn/${subject.slug}`}>{subject.title}</Link></li>)}
          </ul>
        </section>
        <section>
          <h2 className="font-heading text-lg font-semibold">Roadmap</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{role.roadmap.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
        <section className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">Technical questions</h2>
          <div className="grid gap-4 md:grid-cols-2">{technical.map((question) => <InterviewQuestionCard key={question.slug} {...question} />)}</div>
        </section>
        <section className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">Coding questions</h2>
          {coding.length === 0 && role.exerciseSlugs.length === 0 ? <p className="text-sm text-muted-foreground">No coding question is published for this role yet.</p> : null}
          <ul className="list-disc pl-5 text-sm">{role.exerciseSlugs.map((slug) => <li key={slug}><Link className="text-primary underline-offset-4 hover:underline" href={`/practice/${slug}`}>{exerciseTitle.get(slug) ?? slug}</Link></li>)}</ul>
          <div className="grid gap-4 md:grid-cols-2">{coding.map((question) => <InterviewQuestionCard key={question.slug} {...question} />)}</div>
        </section>
        <section>
          <h2 className="font-heading text-lg font-semibold">Project and scenario practice</h2>
          <p className="mt-2 text-sm">Use the <Link className="text-primary underline-offset-4 hover:underline" href="/interview/projects">project prompts</Link> with a project from this role. Scenario questions that exist in the bank are included with the technical list.</p>
        </section>
        <section className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">HR questions</h2>
          <div className="grid gap-4 md:grid-cols-2">{hr.map((question) => <InterviewQuestionCard key={question.slug} {...question} />)}</div>
        </section>
      </Container>
    </>
  );
}

export default function RolePage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading role…</Container>}>
        <RoleBody {...props} />
      </Suspense>
    </main>
  );
}
