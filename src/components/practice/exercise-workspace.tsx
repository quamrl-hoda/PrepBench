"use client";

import { useEffect, useMemo, useState } from "react";

import { CodeEditor } from "@/components/practice/code-editor";
import { OutputConsole } from "@/components/practice/output-console";
import { ProblemStatement } from "@/components/practice/problem-statement";
import { TestCasePanel } from "@/components/practice/test-case-panel";
import { practiceLanguages } from "@/data/practice/languages";
import { usePracticeStore } from "@/hooks/use-practice-store";
import type { ExerciseRunReport, PublicExercise } from "@/types/practice";

export function ExerciseWorkspace({ exercise }: { exercise: PublicExercise }) {
  const store = usePracticeStore();
  const language = exercise.languages.includes(store.language)
    ? store.language
    : (exercise.languages[0] ?? "python");
  const draftKey = `${exercise.slug}:${language}`;
  const starter = exercise.starterCode[language] ?? "";
  const [code, setCode] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState("");
  const [report, setReport] = useState<ExerciseRunReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const source = code ?? store.drafts[draftKey] ?? starter;

  const { rememberExercise, saveDraft, setLanguage, markSolved, addHistory } = store;

  useEffect(() => {
    rememberExercise(exercise.slug);
  }, [exercise.slug, rememberExercise]);

  const executable = useMemo(
    () =>
      practiceLanguages.some((item) => item.id === language && item.executable) &&
      exercise.scored,
    [exercise.scored, language],
  );

  async function post(path: "run" | "submit") {
    setBusy(true);
    try {
      const response = await fetch(`/api/practice/exercises/${exercise.slug}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          source,
          stdin: path === "run" && customInput.trim() ? customInput : undefined,
        }),
      });
      const body = (await response.json()) as {
        ok: boolean;
        data?: ExerciseRunReport;
        error?: { message: string };
      };
      if (!body.ok || !body.data) {
        setReport({
          verdict: "execution_failed",
          tests: [],
          passed: 0,
          total: 0,
          message: body.error?.message ?? "The request failed.",
        });
        return;
      }
      setReport(body.data);
      if (path === "submit" && body.data.verdict !== "execution_failed") {
        const accepted = body.data.verdict === "accepted";
        if (accepted) markSolved(exercise.slug);
        addHistory({
          id: `${exercise.slug}-${Date.now()}`,
          kind: "exercise",
          slug: exercise.slug,
          title: exercise.title,
          score: body.data.passed,
          total: body.data.total,
          accuracy:
            body.data.total === 0
              ? 0
              : Math.round((body.data.passed / body.data.total) * 100),
          at: new Date().toISOString(),
          accepted,
        });
      }
    } catch {
      setReport({
        verdict: "execution_failed",
        tests: [],
        passed: 0,
        total: 0,
        message: "The request failed.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <ProblemStatement exercise={exercise} />
      <div className="space-y-4">
        <CodeEditor
          languages={exercise.languages}
          language={language}
          code={source}
          scored={executable}
          busy={busy}
          customInput={customInput}
          onLanguage={(next) => {
            setCode(null);
            setReport(null);
            setLanguage(next);
          }}
          onCode={(next) => {
            setCode(next);
            saveDraft(draftKey, next);
          }}
          onCustomInput={setCustomInput}
          onRun={() => void post("run")}
          onSubmit={() => void post("submit")}
          onReset={() => {
            setCode(starter);
            saveDraft(draftKey, starter);
          }}
          onCopy={() => {
            void navigator.clipboard.writeText(source);
            setCopied(true);
          }}
        />
        {copied ? <p className="text-xs text-muted-foreground">Copied.</p> : null}
        <OutputConsole report={report} />
        <TestCasePanel samples={exercise.sampleTests} report={report} />
      </div>
    </div>
  );
}
