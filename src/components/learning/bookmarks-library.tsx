"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { useBookmarks } from "@/hooks/use-learning-store";
import { Bookmark } from "lucide-react";

export function BookmarksLibrary() {
  const { bookmarks, remove } = useBookmarks();

  if (bookmarks.length === 0) {
    return (
      <EmptyState
        title="No bookmarks yet"
        description="Bookmark a subject, module, topic, or takeaway while you study. Bookmarks stay in this browser."
        icon={<Bookmark className="size-10" />}
      />
    );
  }

  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-card">
      {bookmarks.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <Link href={item.href} className="font-medium hover:text-primary">
              {item.title}
            </Link>
            <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {item.type}
            </Badge>
            <Button type="button" size="sm" variant="ghost" onClick={() => remove(item.id)}>
              Remove
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
