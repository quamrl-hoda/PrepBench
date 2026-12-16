"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { InterviewFeedback } from "@/components/interview/interview-feedback";
import type { StoredEvaluation } from "@/hooks/use-interview-store";

export function AIInterviewerPanel({
  questionSlug,
  answer,
  onEvaluation,
}: {
  questionSlug: string;
  answer: string;
  onEvaluation?: (evaluation: StoredEvaluation) => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [message, setMessage] = useState("");
  const [evaluation, setEvaluation] = useState<StoredEvaluation | undefined>();

  async function review() {
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionSlug, answer }),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        data?: StoredEvaluation;
        error?: { message: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setStatus("error");
        setMessage(payload.error?.message ?? "The review did not complete.");
        setEvaluation(undefined);
        return;
      }
      const next = { ...payload.data, source: "model" as const };
      setEvaluation(next);
      setStatus("done");
      onEvaluation?.(next);
    } catch {
      setStatus("error");
      setMessage("The review could not be reached.");
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-border p-4">
      <h2 className="font-heading text-lg font-semibold">Model review</h2>
      <p className="text-sm text-muted-foreground">
        A review is requested only when you press the button. If the server has no model configured, you will see that message and no score.
      </p>
      <Button type="button" onClick={review} disabled={status === "loading" || answer.trim().length === 0}>
        {status === "loading" ? "Reviewing…" : "Review this answer"}
      </Button>
      {status === "error" ? <p className="text-sm text-destructive">{message}</p> : null}
      {evaluation ? <InterviewFeedback evaluation={evaluation} /> : null}
    </section>
  );
}
