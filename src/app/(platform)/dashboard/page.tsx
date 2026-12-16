import Link from "next/link";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SubjectCard } from "@/components/shared/subject-card";
import { Button } from "@/components/ui/button";
import { mockUser } from "@/data/mock/user";
import { getSubjects } from "@/lib/content";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const subjects = getSubjects().slice(0, 2);

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Welcome back"
        title={`Hi, ${mockUser.name.split(" ")[0]}`}
        description={mockUser.headline}
        actions={<Button render={<Link href="/explore" />}>Find a subject</Button>}
      />
      <Container className="space-y-10 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Study streak" value={`${mockUser.streakDays} days`} />
          <StatCard label="Subjects in progress" value="3" hint="Mock dashboard data" />
          <StatCard label="Topics completed" value="14" />
          <StatCard label="Practice accuracy" value="82%" />
        </div>
        <section>
          <h2 className="font-heading text-xl font-semibold">Continue learning</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {subjects.map((s) => (
              <li key={s.id}>
                <SubjectCard subject={s} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </main>
  );
}