import { NotesLibrary } from "@/components/learning/notes-library";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Notes" };

export default function NotesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Capture"
        title="Notes"
        description="Notes you write while studying stay in this browser."
      />
      <Container className="py-10">
        <NotesLibrary />
      </Container>
    </main>
  );
}
