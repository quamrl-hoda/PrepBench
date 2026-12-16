import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SubjectOverview } from "@/components/curriculum/subject-overview";
import { getCurriculumSnapshot } from "@/data/curriculum";
import { readSubject } from "@/services/curriculum";
import { subjectStaticParams } from "@/services/curriculum-query";

type Props = { params: Promise<{ subjectSlug: string }> };

export function generateStaticParams() {
  return subjectStaticParams(getCurriculumSnapshot());
}

export async function generateMetadata({ params }: Props) {
  const { subjectSlug } = await params;
  const subject = getCurriculumSnapshot().subjects.find((item) => item.slug === subjectSlug);
  return { title: subject?.title ?? "Subject" };
}

async function SubjectPageBody({ params }: { params: Promise<{ subjectSlug: string }> }) {
  const { subjectSlug } = await params;
  const result = await readSubject(subjectSlug);
  if (!result.data) notFound();
  return <SubjectOverview subject={result.data} />;
}

export default async function LearnSubjectPage({ params }: Props) {
  const { subjectSlug } = await params;
  const known = getCurriculumSnapshot().subjects.some((subject) => subject.slug === subjectSlug);
  if (!known) notFound();

  return (
    <Suspense
      fallback={<div className="p-12 text-sm text-muted-foreground">Loading subject…</div>}
    >
      <SubjectPageBody params={params} />
    </Suspense>
  );
}
