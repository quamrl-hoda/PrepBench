import type { StoredEvaluation } from "@/hooks/use-interview-store";

export function InterviewFeedback({
  evaluation,
  selfRating,
}: {
  evaluation?: StoredEvaluation;
  selfRating?: number;
}) {
  if (!evaluation && !selfRating) {
    return <p className="text-sm text-muted-foreground">No score. A number appears only after a model review or a self-rating you enter yourself.</p>;
  }
  return (
    <div className="space-y-3 text-sm">
      {evaluation ? (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <p className="font-medium">Model review</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            <li>Technical accuracy: {evaluation.technicalAccuracy}/5</li>
            <li>Relevance: {evaluation.relevance}/5</li>
            <li>Clarity: {evaluation.clarity}/5</li>
            <li>Communication: {evaluation.communication}/5</li>
            <li>Structure: {evaluation.structure}/5</li>
            <li>Problem solving: {evaluation.problemSolving}/5</li>
          </ul>
          {evaluation.missingConcepts.length > 0 ? <p>Missing: {evaluation.missingConcepts.join(", ")}</p> : null}
          {evaluation.improvements.length > 0 ? <p>Improve: {evaluation.improvements.join(" ")}</p> : null}
          <p>Example the model wrote: {evaluation.strongerExample}</p>
          {evaluation.revisionTopics.length > 0 ? <p>Revise: {evaluation.revisionTopics.join(", ")}</p> : null}
        </div>
      ) : null}
      {selfRating ? (
        <p className="rounded-xl border border-border p-4">Self-assessment: {selfRating}/5. This is your own rating, not a model score.</p>
      ) : null}
    </div>
  );
}
