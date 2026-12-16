"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

type OutlineSubject = {
  slug: string;
  title: string;
  categorySlug: string;
  count: number;
  topics: Array<{ slug: string; title: string; moduleSlug: string; count: number }>;
};

type FormValues = {
  mode: string;
  subject: string;
  module: string;
  topic: string;
  difficulty: string;
  count: number;
  timed: boolean;
};

const modes = [
  ["topic", "Topic-wise practice"],
  ["module", "Module-wise practice"],
  ["subject", "Subject-wise practice"],
  ["mixed", "Mixed MCQ practice"],
  ["interview", "Interview preparation"],
  ["placement", "Placement preparation"],
  ["competitive", "Competitive exam practice"],
  ["daily", "Daily practice set"],
  ["timed", "Timed mock test"],
] as const;

export function McqSetup({
  outline,
  attempts,
}: {
  outline: { subjects: OutlineSubject[]; total: number };
  attempts: Array<{ subjectSlug: string; topicSlug: string; difficulty: string; correct: boolean }>;
}) {
  const router = useRouter();
  const form = useForm<FormValues>({
    defaultValues: { mode: "subject", subject: "python", module: "", topic: "", difficulty: "", count: 5, timed: false },
  });
  const [mode, setMode] = useState("subject");
  const [subject, setSubject] = useState("python");
  const [moduleSlug, setModuleSlug] = useState("");
  const modeField = form.register("mode");
  const subjectField = form.register("subject");
  const moduleField = form.register("module");
  const needsScope = mode === "topic" || mode === "module" || mode === "subject" || mode === "timed";
  const subjectRow = outline.subjects.find((item) => item.slug === subject);
  const modules = useMemo(() => {
    const map = new Map<string, number>();
    for (const topic of subjectRow?.topics ?? []) map.set(topic.moduleSlug, (map.get(topic.moduleSlug) ?? 0) + topic.count);
    return [...map.entries()];
  }, [subjectRow]);
  const topics = (subjectRow?.topics ?? []).filter((topic) => !moduleSlug || topic.moduleSlug === moduleSlug);
  const withQuestions = outline.subjects.filter((item) => item.count > 0);
  const accuracy = attempts.length === 0 ? null : Math.round((attempts.filter((item) => item.correct).length / attempts.length) * 100);

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        {outline.total} published questions. Subjects without a count have no questions yet. Answer keys stay on the server until you submit.
        Progress stays in this browser and is not synchronized between devices.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Attempted here" value={String(attempts.length)} />
        <Stat label="Correct here" value={String(attempts.filter((item) => item.correct).length)} />
        <Stat label="Accuracy" value={accuracy == null ? "—" : `${accuracy}%`} />
      </div>
      <form
        className="grid gap-4 rounded-xl border border-border p-4 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) => {
          const params = new URLSearchParams();
          const selectedMode = values.mode === "timed" ? values.subject ? "subject" : "mixed" : values.mode;
          params.set("mode", selectedMode);
          if (needsScope && values.subject) params.set("subject", values.subject);
          if ((values.mode === "module" || values.mode === "topic") && values.module) params.set("module", values.module);
          if (values.mode === "topic" && values.topic) params.set("topic", values.topic);
          if (values.difficulty) params.set("difficulty", values.difficulty);
          params.set("count", String(values.count));
          if (values.timed || values.mode === "timed") params.set("timed", "1");
          router.push(`/practice/mcq/session?${params.toString()}`);
        })}
      >
        <label className="space-y-1 text-sm">
          <span className="font-medium">Mode</span>
          <select
            className="h-9 w-full rounded-lg border border-input bg-background px-2"
            {...modeField}
            onChange={(event) => {
              setMode(event.target.value);
              void modeField.onChange(event);
            }}
          >
            {modes.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Questions</span>
          <input type="number" min={1} max={20} className="h-9 w-full rounded-lg border border-input bg-background px-2" {...form.register("count", { valueAsNumber: true })} />
        </label>
        {needsScope ? (
          <label className="space-y-1 text-sm">
            <span className="font-medium">Subject</span>
            <select
              className="h-9 w-full rounded-lg border border-input bg-background px-2"
              {...subjectField}
              onChange={(event) => {
                setSubject(event.target.value);
                setModuleSlug("");
                form.setValue("module", "");
                form.setValue("topic", "");
                void subjectField.onChange(event);
              }}
            >
              {withQuestions.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title} ({item.count})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {mode === "module" || mode === "topic" ? (
          <label className="space-y-1 text-sm">
            <span className="font-medium">Module</span>
            <select
              className="h-9 w-full rounded-lg border border-input bg-background px-2"
              {...moduleField}
              onChange={(event) => {
                setModuleSlug(event.target.value);
                form.setValue("topic", "");
                void moduleField.onChange(event);
              }}
            >
              <option value="">All modules</option>
              {modules.map(([slug, count]) => (
                <option key={slug} value={slug}>
                  {slug} ({count})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {mode === "topic" ? (
          <label className="space-y-1 text-sm">
            <span className="font-medium">Topic</span>
            <select className="h-9 w-full rounded-lg border border-input bg-background px-2" {...form.register("topic")}>
              <option value="">Choose a topic</option>
              {topics.map((topic) => (
                <option key={topic.slug} value={topic.slug}>
                  {topic.title} ({topic.count})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="space-y-1 text-sm">
          <span className="font-medium">Difficulty</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-2" {...form.register("difficulty")}>
            <option value="">All difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" {...form.register("timed")} />
          Timed mock. Explanations appear after submission.
        </label>
        <Button type="submit">Start practice</Button>
      </form>
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Question bank</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {outline.subjects.map((item) => (
            <li key={item.slug} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">{item.title}</p>
              <p className="text-muted-foreground">
                {item.count === 0 ? "No questions published yet." : `${item.count} questions`}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl font-semibold">{value}</p>
    </div>
  );
}
