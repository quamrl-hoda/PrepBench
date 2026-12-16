import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/shared/link-button";
import { Progress } from "@/components/ui/progress";
import { getDefaultTopicId, getSubjectBySlug, getSubjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getSubjects().map((subject) => ({ slug: subject.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const subject = getSubjectBySlug(slug);
  return { title: subject?.name ?? "Subject" };
}

export default async function SubjectOverviewPage({ params }: Props) {
  const { slug } = await params;
  const subject = getSubjectBySlug(slug);
  if (!subject) notFound();

  const firstTopic = getDefaultTopicId(subject);

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Subject overview"
        title={subject.name}
        description={subject.description}
        actions={
          <LinkButton href={`/learn/${subject.slug}/${firstTopic}`}>
            Continue learning
          </LinkButton>
        }
      />
      <Container className="space-y-10 py-10">
        <div className="flex flex-wrap gap-2">
          {subject.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
        <div className="max-w-md space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Your progress</span>
            <span className="font-medium">{subject.progressPercent}%</span>
          </div>
          <Progress value={subject.progressPercent} />
        </div>
        <section>
          <h2 className="font-heading text-xl font-semibold">Syllabus</h2>
          <ul className="mt-6 space-y-6">
            {subject.modules.map((mod) => (
              <li key={mod.id} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-semibold">{mod.title}</h3>
                <ul className="mt-3 space-y-2">
                  {mod.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link
                        href={`/learn/${subject.slug}/${topic.id}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {topic.title}
                      </Link>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {topic.durationMinutes} min
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </main>
  );
}