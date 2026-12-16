import { Suspense } from "react";

import { RoadmapDashboardPanel } from "@/components/roadmap/roadmap-dashboard-panel";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SubjectCard } from "@/components/shared/subject-card";
import { LinkButton } from "@/components/shared/link-button";
import { mockUser } from "@/data/mock/user";
import { getSubjects } from "@/lib/content";
import { readRoadmapHome } from "@/services/roadmap";

export const metadata = { title: "Dashboard" };

async function RoadmapSlice() {
  const home = await readRoadmapHome({});
  return <RoadmapDashboardPanel roadmaps={home.all} />;
}

export default function DashboardPage() {
  const subjects = getSubjects()
    .slice(0, 2)
    .map((subject) => ({
      card: {
        slug: subject.slug,
        title: subject.name,
        description: subject.description,
        categorySlug: subject.categoryId,
        categoryName: "In progress",
        difficulty: subject.difficulty,
        estimatedDuration: `${subject.moduleCount} modules`,
        moduleCount: subject.moduleCount,
        topicCount: subject.topicCount,
        tags: subject.tags,
        hasCurriculum: subject.modules.length > 0,
        order: 1,
      },
      href: `/subjects/${subject.slug}`,
    }));

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Welcome back"
        title={`Hi, ${mockUser.name.split(" ")[0]}`}
        description={mockUser.headline}
        actions={<LinkButton href="/explore">Find a subject</LinkButton>}
      />
      <Container className="space-y-10 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Study streak" value={`${mockUser.streakDays} days`} />
          <StatCard label="Subjects in progress" value="3" hint="Mock dashboard data" />
          <StatCard label="Topics completed" value="14" />
          <StatCard label="Practice accuracy" value="82%" />
        </div>
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Loading roadmap progress…</p>
          }
        >
          <RoadmapSlice />
        </Suspense>
        <section>
          <h2 className="font-heading text-xl font-semibold">Continue learning</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {subjects.map((subject) => (
              <li key={subject.card.slug}>
                <SubjectCard subject={subject.card} href={subject.href} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </main>
  );
}
