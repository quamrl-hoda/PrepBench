"use client";

import { InterviewFeedback } from "@/components/interview/interview-feedback";
import { LinkButton } from "@/components/shared/link-button";
import { useInterviewStore } from "@/hooks/use-interview-store";

function minutesBetween(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "unknown";
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

export function InterviewResult({ sessionId }: { sessionId: string }) {
  const store = useInterviewStore();
  const session = store.sessions.find((item) => item.id === sessionId);
  if (!session || !session.submittedAt) {
    return <p className="text-sm text-muted-foreground">There is no submitted interview with this id on this browser.</p>;
  }
  const answered = session.questions.filter((question) => (session.answers[question.slug] ?? "").trim().length > 0);
  const unanswered = session.questions.length - answered.length;
  const modelScores = answered
    .map((question) => session.evaluations[question.slug])
    .filter((item) => item && item.source === "model");
  const selfScores = answered
    .map((question) => session.selfRatings[question.slug])
    .filter((item): item is number => typeof item === "number");
  const overallModel = modelScores.length === answered.length && answered.length > 0
    ? Math.round((modelScores.reduce((sum, item) => sum + item.technicalAccuracy + item.relevance + item.clarity + item.communication + item.structure + item.problemSolving, 0) / (modelScores.length * 6)) * 10) / 10
    : null;
  const overallSelf = selfScores.length === answered.length && answered.length > 0
    ? Math.round((selfScores.reduce((sum, item) => sum + item, 0) / selfScores.length) * 10) / 10
    : null;

  return (
    <div className="space-y-6">
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        <li>Total questions: {session.questions.length}</li>
        <li>Answered: {answered.length}</li>
        <li>Unanswered: {unanswered}</li>
        <li>Time: {minutesBetween(session.startedAt, session.submittedAt)}</li>
      </ul>
      {overallModel !== null ? <p className="text-sm">Overall model score: {overallModel}/5. This averages the six model criteria across every answered question.</p> : <p className="text-sm text-muted-foreground">No overall model score. That number appears only when every answered question has a completed model review.</p>}
      {overallSelf !== null ? <p className="text-sm">Overall self-assessment: {overallSelf}/5. You entered these ratings.</p> : null}
      <div className="flex flex-wrap gap-2">
        <LinkButton href="/interview/mock">New interview</LinkButton>
        <LinkButton href={`/interview/mock/${session.id}`} variant="outline">Review answers</LinkButton>
      </div>
      <ol className="space-y-6">
        {session.questions.map((question) => {
          const text = session.answers[question.slug] ?? "";
          return (
            <li key={question.slug} className="space-y-3 rounded-xl border border-border p-4">
              <h2 className="font-heading text-lg font-semibold">{question.title}</h2>
              <p className="text-sm">{question.questionText}</p>
              <p className="text-sm"><span className="font-medium">Your answer. </span>{text.trim() ? text : "Unanswered."}</p>
              <p className="text-sm"><span className="font-medium">Published notes. </span>{question.answer}</p>
              <label className="grid max-w-xs gap-1 text-sm">
                Self-rating
                <select
                  value={session.selfRatings[question.slug] ?? ""}
                  onChange={(event) => store.setSelfRating(session.id, question.slug, Number(event.target.value))}
                >
                  <option value="" disabled>Choose 1 to 5</option>
                  {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}</option>)}
                </select>
              </label>
              <InterviewFeedback evaluation={session.evaluations[question.slug]} selfRating={session.selfRatings[question.slug]} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
