import Link from "next/link";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { LinkButton } from "@/components/shared/link-button";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import type { SubjectDetail } from "@/types/curriculum";

export function SubjectOverview({ subject }: { subject: SubjectDetail }) {
  const firstTopic = subject.modules.flatMap((module) => module.topics)[0];

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow={subject.categoryName}
        title={subject.title}
        description={subject.description}
        actions={
          firstTopic ? (
            <LinkButton href={`/learn/${subject.slug}/${firstTopic.slug}`}>Start learning</LinkButton>
          ) : undefined
        }
      />
      <Container className="space-y-10 py-10">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Difficulty" value={subject.difficulty} />
          <Stat label="Estimated duration" value={subject.estimatedDuration} />
          <Stat label="Modules" value={String(subject.moduleCount)} />
          <Stat label="Topics" value={String(subject.topicCount)} />
        </dl>

        <section className="grid gap-8 lg:grid-cols-2">
          <InfoList title="Prerequisites" items={subject.prerequisites} empty="None beyond curiosity." />
          <InfoList title="Skills acquired" items={subject.skills} />
        </section>

        <section>
          <h2 className="font-heading text-xl font-semibold">Learning objectives</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
            {subject.learningObjectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-heading text-xl font-semibold">Syllabus</h2>
          {subject.hasCurriculum ? (
            <ol className="mt-6 space-y-6">
              {subject.modules.map((module) => (
                <li id={`module-${module.slug}`} key={module.id} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold">
                    {module.order}. {module.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">{module.description}</p>
                  <ul className="mt-4 space-y-2">
                    {module.topics.map((topic) => (
                      <li key={topic.slug} className="flex flex-wrap items-baseline gap-x-2">
                        <Link
                          href={`/learn/${subject.slug}/${topic.slug}`}
                          className="text-sm text-primary hover:underline"
                        >
                          {topic.order}. {topic.title}
                        </Link>
                        <span className="text-xs capitalize text-muted-foreground">
                          {topic.difficulty} · {topic.estimatedMinutes} min
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-6">
              <EmptyState
                title="Syllabus not published"
                description="This is a catalog record so the subject can be discovered and extended. It does not yet include modules, topics, or lessons."
              />
            </div>
          )}
        </section>

        {subject.related.length > 0 ? (
          <section>
            <h2 className="font-heading text-xl font-semibold">Related subjects</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {subject.related.map((related) => (
                <li key={related.slug}>
                  <Badge variant="secondary" render={<Link href={`/learn/${related.slug}`} />}>
                    {related.title}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium capitalize">{value}</dd>
    </div>
  );
}

function InfoList({ title, items, empty }: { title: string; items: string[]; empty?: string }) {
  return (
    <div>
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
