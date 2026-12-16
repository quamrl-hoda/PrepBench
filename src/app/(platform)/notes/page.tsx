import Link from "next/link";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockNotes } from "@/data/mock/notes";
import { StickyNote } from "lucide-react";

export const metadata = { title: "Notes" };

export default function NotesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Capture"
        title="Notes"
        description="Quick captures tied to topics you are studying."
      />
      <Container className="py-10">
        {mockNotes.length === 0 ? (
          <EmptyState
            title="No notes yet"
            description="Start a topic and add notes from the learning toolbar."
            icon={<StickyNote className="size-10" />}
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {mockNotes.map((note) => (
              <li key={note.id}>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <Link
                        href={`/learn/${note.subjectSlug}/${note.topicId}`}
                        className="hover:text-primary"
                      >
                        {note.title}
                      </Link>
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Updated {note.updatedAt}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{note.excerpt}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}