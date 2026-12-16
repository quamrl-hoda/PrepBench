import Link from "next/link";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { mockBookmarks } from "@/data/mock/bookmarks";

export const metadata = { title: "Bookmarks" };

export default function BookmarksPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Saved"
        title="Bookmarks"
        description="Subjects, topics, and roadmaps you have saved for later."
      />
      <Container className="py-10">
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {mockBookmarks.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <Link href={item.href} className="font-medium hover:text-primary">
                  {item.title}
                </Link>
                <p className="text-xs text-muted-foreground">Saved {item.savedAt}</p>
              </div>
              <Badge variant="outline" className="capitalize">
                {item.type}
              </Badge>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}