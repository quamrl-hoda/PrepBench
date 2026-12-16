import { SubjectCard } from "@/components/shared/subject-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { getSubjects } from "@/lib/content";

export const metadata = { title: "Explore subjects" };

export default function ExplorePage() {
  const subjects = getSubjects();

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Catalog"
        title="Explore subjects"
        description="Browse structured learning paths with modules, topics, and progress tracking."
      />
      <Container className="py-10">
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <li key={subject.id}>
              <SubjectCard subject={subject} />
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}