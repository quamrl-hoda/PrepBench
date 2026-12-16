"use client";

import { useState } from "react";

const prompts = [
  "Explain this project in under two minutes.",
  "Why did you choose this technology?",
  "What problem does it solve?",
  "Explain the architecture.",
  "What was your biggest technical challenge?",
  "How did you test the project?",
  "What would you improve?",
  "How would you scale it?",
];

export function ProjectInterviewPanel() {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");
  const [stack, setStack] = useState("");
  const [architecture, setArchitecture] = useState("");
  const [challenge, setChallenge] = useState("");
  const [result, setResult] = useState("");
  const [active, setActive] = useState(prompts[0]);
  const [answer, setAnswer] = useState("");
  const filled = name.trim().length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="grid gap-3 text-sm">
        <label className="grid gap-1">Project name<input className="rounded-lg border border-border bg-background p-2" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="grid gap-1">Problem<input className="rounded-lg border border-border bg-background p-2" value={problem} onChange={(event) => setProblem(event.target.value)} /></label>
        <label className="grid gap-1">Technology stack<input className="rounded-lg border border-border bg-background p-2" value={stack} onChange={(event) => setStack(event.target.value)} /></label>
        <label className="grid gap-1">Architecture<textarea className="rounded-lg border border-border bg-background p-2" rows={3} value={architecture} onChange={(event) => setArchitecture(event.target.value)} /></label>
        <label className="grid gap-1">Hardest challenge<textarea className="rounded-lg border border-border bg-background p-2" rows={3} value={challenge} onChange={(event) => setChallenge(event.target.value)} /></label>
        <label className="grid gap-1">Result<textarea className="rounded-lg border border-border bg-background p-2" rows={3} value={result} onChange={(event) => setResult(event.target.value)} /></label>
        <p className="text-xs text-muted-foreground">These notes stay in this page. They are prompts for you to practise, not a critique from a model.</p>
      </form>
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">{filled ? name : "Your project"}</h2>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>Problem: {problem || "Add a problem statement."}</li>
          <li>Stack: {stack || "Add the stack."}</li>
          <li>Architecture: {architecture || "Add the architecture."}</li>
          <li>Challenge: {challenge || "Add the challenge."}</li>
          <li>Result: {result || "Add the result."}</li>
          <li>Future work belongs in the improvement prompt.</li>
        </ul>
        <div className="flex flex-col gap-2">
          {prompts.map((prompt) => (
            <button key={prompt} type="button" className="rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => setActive(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
        <p className="text-sm font-medium">{active}{filled ? ` — ${name}` : ""}{stack && active.includes("technology") ? ` You listed ${stack}.` : ""}</p>
        <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} rows={6} className="w-full rounded-xl border border-border bg-background p-3 text-sm" aria-label="Practice answer" />
      </div>
    </div>
  );
}
