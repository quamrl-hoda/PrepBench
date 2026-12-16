"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearLearningData, useLearningNotes, useRecentTopics } from "@/hooks/use-learning-store";
import { StickyNote } from "lucide-react";

export function NotesLibrary() {
  const { notes, remove } = useLearningNotes();
  const { lastVisited } = useRecentTopics();
  const [query, setQuery] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((note) => `${note.body} ${note.topicTitle} ${note.subjectTitle}`.toLowerCase().includes(q));
  }, [notes, query]);

  return (
    <div className="space-y-6">
      {lastVisited ? (
        <p className="text-sm text-muted-foreground">
          Continue{" "}
          <Link href={lastVisited.href} className="font-medium text-primary hover:underline">
            {lastVisited.title}
          </Link>
          . This browser remembers the last topic you opened.
        </p>
      ) : null}
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notes" aria-label="Search notes" />
      {visible.length === 0 ? (
        <EmptyState
          title="No notes yet"
          description="Open a topic and save a note from the Notes action. Notes stay in this browser."
          icon={<StickyNote className="size-10" />}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((note) => (
            <li key={note.id} className="rounded-xl border border-border bg-card p-5">
              <Link href={`/learn/${note.subjectSlug}/${note.topicSlug}`} className="font-medium hover:text-primary">
                {note.topicTitle}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">{note.subjectTitle}</p>
              <p className="mt-3 line-clamp-4 text-sm whitespace-pre-wrap text-muted-foreground">{note.body}</p>
              <Button type="button" size="sm" variant="ghost" className="mt-3" onClick={() => remove(note.id)}>
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-border pt-4">
        {confirmClear ? (
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              clearLearningData();
              setConfirmClear(false);
            }}
          >
            Confirm clear browser learning data
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={() => setConfirmClear(true)}>
            Clear learning data in this browser
          </Button>
        )}
      </div>
    </div>
  );
}
