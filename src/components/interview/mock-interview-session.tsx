"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AIInterviewerPanel } from "@/components/interview/ai-interviewer-panel";
import { InterviewTimer } from "@/components/interview/interview-timer";
import { Button } from "@/components/ui/button";
import { useInterviewStore, type InterviewSession } from "@/hooks/use-interview-store";

export function MockInterviewSession({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const store = useInterviewStore();
  const session = store.sessions.find((item) => item.id === sessionId);
  const [draft, setDraft] = useState<string | null>(null);
  if (!session) {
    return (
      <p className="text-sm text-muted-foreground">
        This interview is not on this browser. Start one from the mock interview page. Progress does not sync across devices.
      </p>
    );
  }
  if (session.submittedAt) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">This interview is submitted. The timer has stopped. Answers below are the ones saved on this browser.</p>
        <ol className="space-y-4">
          {session.questions.map((item, itemIndex) => (
            <li key={item.slug} className="rounded-xl border border-border p-4 text-sm">
              <p className="font-medium">Question {itemIndex + 1}. {item.title}</p>
              <p className="mt-2">{item.questionText}</p>
              <p className="mt-2"><span className="font-medium">Your answer. </span>{(session.answers[item.slug] ?? "").trim() || "Unanswered."}</p>
              {session.marked.includes(item.slug) ? <p className="mt-1 text-muted-foreground">Marked for review.</p> : null}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => {
              const next: InterviewSession = {
                ...session,
                id: crypto.randomUUID(),
                startedAt: new Date().toISOString(),
                submittedAt: undefined,
                index: 0,
                answers: {},
                marked: [],
                selfRatings: {},
                evaluations: {},
              };
              store.startSession(next);
              router.push(`/interview/mock/${next.id}`);
            }}
          >
            Retry interview
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push(`/interview/mock/${session.id}/result`)}>Back to result</Button>
        </div>
      </div>
    );
  }
  const index = Math.min(session.index, session.questions.length - 1);
  const question = session.questions[index];
  const saved = session.answers[question.slug] ?? "";
  const value = draft ?? saved;

  function move(next: number) {
    store.saveAnswer(sessionId, question.slug, value);
    store.setIndex(sessionId, next);
    setDraft(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Question {index + 1} of {session.questions.length}</p>
        <InterviewTimer startedAt={session.startedAt} durationMinutes={session.durationMinutes} />
      </div>
      <h2 className="font-heading text-xl font-semibold">{question.title}</h2>
      <p className="text-sm leading-6">{question.questionText}</p>
      <label className="grid gap-1 text-sm">
        Your answer
        <textarea
          value={value}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => store.saveAnswer(sessionId, question.slug, value)}
          rows={8}
          maxLength={4000}
          className="rounded-xl border border-border bg-background p-3"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={index === 0} onClick={() => move(index - 1)}>Previous</Button>
        <Button type="button" variant="outline" disabled={index === session.questions.length - 1} onClick={() => move(index + 1)}>Next</Button>
        <Button type="button" variant="ghost" onClick={() => store.toggleMarked(sessionId, question.slug)}>
          {session.marked.includes(question.slug) ? "Marked for review" : "Mark for review"}
        </Button>
        <Button
          type="button"
          onClick={() => {
            store.saveAnswer(sessionId, question.slug, value);
            store.submitSession(sessionId);
            router.push(`/interview/mock/${sessionId}/result`);
          }}
        >
          Submit interview
        </Button>
      </div>
      <AIInterviewerPanel
        questionSlug={question.slug}
        answer={value}
        onEvaluation={(evaluation) => store.setEvaluation(sessionId, question.slug, evaluation)}
      />
    </div>
  );
}
