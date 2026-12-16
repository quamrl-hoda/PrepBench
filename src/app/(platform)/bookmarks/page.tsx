import { BookmarksLibrary } from "@/components/learning/bookmarks-library";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Bookmarks" };

export default function BookmarksPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Saved"
        title="Bookmarks"
        description="Subjects, modules, topics, and ideas you save stay in this browser."
      />
      <Container className="py-10">
        <BookmarksLibrary />
      </Container>
    </main>
  );
}
