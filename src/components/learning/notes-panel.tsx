"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLearningNotes } from "@/hooks/use-learning-store";
import type { LearningNote } from "@/lib/learning-storage";

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `note-${Date.now()}`;
}

export function NotesPanel({
  subjectSlug,
  topicSlug,
  subjectTitle,
  topicTitle,
}: {
  subjectSlug: string;
  topicSlug: string;
  subjectTitle: string;
  topicTitle: string;
}) {
  const { notes, save, remove } = useLearningNotes();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesTopic = note.subjectSlug === subjectSlug && note.topicSlug === topicSlug;
      if (!q) return matchesTopic;
      const haystack = `${note.body} ${note.topicTitle} ${note.subjectTitle}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [notes, query, subjectSlug, topicSlug]);

  const persist = (note: LearningNote) => {
    const ok = save(note);
    setError(ok ? "" : "This browser blocked saving the note.");
    if (ok) {
      setDraft("");
      setEditingId(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Notes for {topicTitle} stay in this browser. They are not synced to another device.
      </p>
      <label className="block space-y-2">
        <span className="text-sm font-medium">{editingId ? "Edit note" : "New note"}</span>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 8000))}
          rows={5}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm leading-relaxed"
          placeholder="Write a reminder, a definition, or a question you still have."
          aria-label="Note text"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={draft.trim().length === 0}
          onClick={() =>
            persist({
              id: editingId ?? newId(),
              subjectSlug,
              topicSlug,
              subjectTitle,
              topicTitle,
              body: draft.trim(),
              updatedAt: new Date().toISOString(),
            })
          }
        >
          {editingId ? "Save changes" : "Save note"}
        </Button>
        {editingId ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setEditingId(null);
              setDraft("");
            }}
          >
            Cancel edit
          </Button>
        ) : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search notes"
        aria-label="Search notes"
      />
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes match this view.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((note) => (
            <li key={note.id} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="text-xs text-muted-foreground">
                {note.subjectTitle} · {note.topicTitle}
              </p>
              <p className="mt-2 text-sm whitespace-pre-wrap leading-relaxed">{note.body}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(note.id);
                    setDraft(note.body);
                  }}
                >
                  Edit
                </Button>
                {pendingDelete === note.id ? (
                  <Button type="button" size="sm" variant="destructive" onClick={() => remove(note.id)}>
                    Confirm delete
                  </Button>
                ) : (
                  <Button type="button" size="sm" variant="ghost" onClick={() => setPendingDelete(note.id)}>
                    Delete
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
