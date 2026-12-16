"use client";

import { Button } from "@/components/ui/button";
import { useInterviewStore } from "@/hooks/use-interview-store";

export function InterviewAnswerPanel({ slug, answer }: { slug: string; answer: string }) {
  const store = useInterviewStore();
  const saved = store.completed.includes(slug);
  const bookmarked = store.bookmarks.includes(slug);
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4">
      <h2 className="font-heading text-lg font-semibold">Published answer</h2>
      <p className="whitespace-pre-wrap text-sm leading-6">{answer}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={saved ? "secondary" : "default"} onClick={() => store.markCompleted(slug)}>
          {saved ? "Marked prepared" : "Mark as prepared"}
        </Button>
        <Button type="button" variant="outline" onClick={() => store.toggleBookmark(slug)}>
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Prepared and bookmarked stay on this browser. They do not sync to another device.</p>
    </section>
  );
}
