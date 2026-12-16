"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useInterviewStore, type InterviewSession, type StoredInterviewQuestion } from "@/hooks/use-interview-store";

const kinds = [
  ["technical", "Technical"],
  ["hr", "HR"],
  ["behavioral", "Behavioral"],
  ["dsa", "DSA"],
  ["mixed", "Mixed"],
  ["ai", "AI and ML"],
] as const;

export function MockInterviewSetup({
  roles,
}: {
  roles: Array<{ slug: string; name: string }>;
}) {
  const router = useRouter();
  const store = useInterviewStore();
  const saved = store.preferences;
  const [roleOverride, setRoleSlug] = useState<string | null>(null);
  const [kindOverride, setKind] = useState<string | null>(null);
  const [difficultyOverride, setDifficulty] = useState<string | null>(null);
  const [countOverride, setCount] = useState<string | null>(null);
  const [durationOverride, setDuration] = useState<string | null>(null);
  const roleSlug = roleOverride ?? (saved.roleSlug || roles[0]?.slug || "");
  const kind = kindOverride ?? (saved.kind || "mixed");
  const difficulty = difficultyOverride ?? saved.difficulty;
  const count = countOverride ?? String(saved.count || 3);
  const duration = durationOverride ?? String(saved.durationMinutes || 20);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    setError("");
    const params = new URLSearchParams({ role: roleSlug, kind, count });
    if (difficulty) params.set("difficulty", difficulty);
    const response = await fetch(`/api/interview/mock?${params.toString()}`);
    const payload = (await response.json()) as { ok: boolean; data?: StoredInterviewQuestion[]; error?: { message: string } };
    if (!response.ok || !payload.ok || !payload.data || payload.data.length === 0) {
      setPending(false);
      setError(payload.error?.message ?? "No published questions match this setup.");
      return;
    }
    const session: InterviewSession = {
      id: crypto.randomUUID(),
      roleSlug,
      kind,
      difficulty,
      durationMinutes: Number(duration) || 20,
      startedAt: new Date().toISOString(),
      index: 0,
      questions: payload.data.map((question) => ({
        slug: question.slug,
        title: question.title,
        questionText: question.questionText,
        answer: question.answer,
        subjectTitle: question.subjectTitle,
        difficulty: question.difficulty,
        questionType: question.questionType,
      })),
      answers: {},
      marked: [],
      selfRatings: {},
      evaluations: {},
    };
    store.setPreferences({
      roleSlug,
      kind,
      difficulty,
      count: Number(count) || 3,
      durationMinutes: Number(duration) || 20,
    });
    store.setRole(roleSlug);
    store.startSession(session);
    router.push(`/interview/mock/${session.id}`);
  }

  return (
    <form
      className="grid max-w-xl gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void start();
      }}
    >
      <label className="grid gap-1 text-sm">
        Job role
        <select className="rounded-lg border border-border bg-background p-2" value={roleSlug} onChange={(event) => setRoleSlug(event.target.value)}>
          {roles.map((role) => <option key={role.slug} value={role.slug}>{role.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Interview type
        <select className="rounded-lg border border-border bg-background p-2" value={kind} onChange={(event) => setKind(event.target.value)}>
          {kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Difficulty
        <select className="rounded-lg border border-border bg-background p-2" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
          <option value="">Any published difficulty</option>
          {["Beginner", "Easy", "Medium", "Hard", "Advanced"].map((item) => <option key={item} value={item.toLowerCase()}>{item}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Number of questions
        <select className="rounded-lg border border-border bg-background p-2" value={count} onChange={(event) => setCount(event.target.value)}>
          {["1", "2", "3", "5", "8"].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Duration
        <select className="rounded-lg border border-border bg-background p-2" value={duration} onChange={(event) => setDuration(event.target.value)}>
          {["10", "20", "30", "45"].map((item) => <option key={item} value={item}>{item} minutes</option>)}
        </select>
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Starting…" : "Start interview"}</Button>
      <p className="text-xs text-muted-foreground">The session stays in this browser. There is no account and no score until you rate yourself or a configured model reviews an answer.</p>
    </form>
  );
}
