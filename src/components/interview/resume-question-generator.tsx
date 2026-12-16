"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useInterviewStore } from "@/hooks/use-interview-store";

const skillWords = ["python", "java", "sql", "javascript", "typescript", "react", "node", "mongodb", "docker", "git", "machine learning", "pandas"];

export function ResumeQuestionGenerator() {
  const store = useInterviewStore();
  const [text, setText] = useState("");
  const [kept, setKept] = useState(false);
  const [message, setMessage] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [unclear, setUnclear] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const source = kept ? store.resumeDraft : text;
  const skills = skillWords.filter((word) => source.toLowerCase().includes(word));

  async function askModel() {
    setPending(true);
    setMessage("");
    setQuestions([]);
    setUnclear([]);
    try {
      const response = await fetch("/api/interview/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: source }),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        data?: { questions: string[]; unclear: string[] };
        error?: { message: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setMessage(payload.error?.message ?? "The model did not review this resume.");
        return;
      }
      setQuestions(payload.data.questions);
      setUnclear(payload.data.unclear);
    } catch {
      setMessage("The model could not be reached.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Paste resume text here. It is not saved unless you check the box. A keyword list is a local match, not a model reading the resume.
      </p>
      <textarea
        value={source}
        onChange={(event) => {
          const next = event.target.value;
          if (kept) store.saveResumeDraft(next);
          else setText(next);
        }}
        rows={12}
        maxLength={12000}
        className="w-full rounded-xl border border-border bg-background p-3 text-sm"
        aria-label="Resume text"
        placeholder="Paste the text of your resume."
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              const next = String(reader.result ?? "").slice(0, 12000);
              if (kept) store.saveResumeDraft(next);
              else setText(next);
            };
            reader.readAsText(file);
          }}
        />
        Plain text file only. PDF is not read.
      </label>
      {store.resumeDraft && !kept ? (
        <button type="button" className="text-left text-sm text-primary underline-offset-4 hover:underline" onClick={() => setKept(true)}>
          Load the resume text already saved on this browser
        </button>
      ) : null}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={kept}
          onChange={(event) => {
            const next = event.target.checked;
            setKept(next);
            if (next) store.saveResumeDraft(text);
            else {
              setText(store.resumeDraft);
              store.clearResumeDraft();
            }
          }}
        />
        Keep this text on this browser
      </label>
      <section>
        <h2 className="font-heading text-lg font-semibold">Keyword match, not a model</h2>
        {skills.length === 0 ? <p className="text-sm text-muted-foreground">None of the listed skill words appear in the text.</p> : (
          <ul className="mt-2 list-disc pl-5 text-sm">{skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
        )}
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {skills.map((skill) => <li key={`${skill}-q`}>Be ready to explain where you used {skill}.</li>)}
          <li>Pick one project and say what you built, what broke, and what you would change.</li>
        </ul>
      </section>
      <Button type="button" onClick={() => void askModel()} disabled={pending || source.trim().length < 40}>
        {pending ? "Asking…" : "Ask a model about this text"}
      </Button>
      {source.trim().length < 40 ? (
        <p className="text-sm text-muted-foreground">A model review needs at least 40 characters. The keyword list above works on shorter text, and it is not a model reading.</p>
      ) : null}
      {message ? <p className="text-sm text-destructive">{message}</p> : null}
      {questions.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Questions from the model</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{questions.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
      {unclear.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Statements the model found unclear</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{unclear.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
    </div>
  );
}
