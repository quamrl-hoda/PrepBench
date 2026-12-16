"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { QuestionCard } from "@/components/practice/question-card";
import { QuizNavigation } from "@/components/practice/quiz-navigation";
import type { StoredAssessment } from "@/components/practice/quiz-result";
import { Button } from "@/components/ui/button";
import { usePracticeStore } from "@/hooks/use-practice-store";
import type { GradeResult, PublicQuestion } from "@/types/practice";

type ResponseMap = Record<string, string | string[]>;

export function AssessmentPlayer({
  title,
  questions,
  timed,
  durationSeconds,
  submitAllUrl,
  resultStorageKey,
  resultHref,
  retryHref,
  passingMarks,
  historySlug,
}: {
  title: string;
  questions: PublicQuestion[];
  timed: boolean;
  durationSeconds: number | null;
  submitAllUrl: string | null;
  resultStorageKey: string;
  resultHref: string;
  retryHref: string;
  passingMarks?: number;
  historySlug?: string;
}) {
  const router = useRouter();
  const store = usePracticeStore();
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<ResponseMap>({});
  const [review, setReview] = useState<boolean[]>(() => questions.map(() => false));
  const [grades, setGrades] = useState<Record<string, GradeResult>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(durationSeconds);
  const [started] = useState(() => Date.now());
  const question = questions[index];

  useEffect(() => {
    if (!timed || remaining == null) return;
    if (remaining <= 0) return;
    const timer = window.setTimeout(
      () => setRemaining((value) => (value == null ? value : value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [remaining, timed]);

  useEffect(() => {
    if (timed && remaining === 0) void finish();
    // finish is stable enough for the timeout edge; including it retriggers the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, timed]);

  const answered = useMemo(
    () => questions.map((item) => hasResponse(responses[item.slug])),
    [questions, responses],
  );

  if (!question) {
    return (
      <p className="text-sm text-muted-foreground">
        No questions match this practice set.
      </p>
    );
  }

  async function gradeCurrent() {
    if (timed) return;
    if (!hasResponse(responses[question.slug])) {
      setError("Enter an answer before checking it.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/practice/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: [{ slug: question.slug, response: responses[question.slug] ?? "" }],
        }),
      });
      const body = (await response.json()) as {
        ok: boolean;
        data?: { results: GradeResult[] };
        error?: { message: string };
      };
      const result = body.data?.results[0];
      if (!body.ok || !result) {
        setError(body.error?.message ?? "The answer could not be checked.");
        return;
      }
      setGrades((current) => ({ ...current, [question.slug]: result }));
      store.addAttempts([
        {
          slug: result.slug,
          subjectSlug: result.subjectSlug,
          subjectTitle: result.subjectTitle,
          topicSlug: result.topicSlug,
          topicTitle: result.topicTitle,
          difficulty: result.difficulty,
          correct: result.correct,
          at: new Date().toISOString(),
        },
      ]);
    } catch {
      setError("The answer could not be checked.");
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const answers = questions.map((item) => ({
        slug: item.slug,
        response: responses[item.slug] ?? "",
      }));
      const response = await fetch(submitAllUrl ?? "/api/practice/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          timeTakenSeconds: Math.max(0, Math.round((Date.now() - started) / 1000)),
        }),
      });
      const body = (await response.json()) as {
        ok: boolean;
        data?: StoredAssessment & {
          results: GradeResult[];
          quiz?: { title: string; passingMarks: number };
        };
        error?: { message: string };
      };
      if (!body.ok || !body.data) {
        setError(body.error?.message ?? "The assessment could not be submitted.");
        setBusy(false);
        return;
      }
      const data = body.data;
      const stored: StoredAssessment = {
        title,
        slug: resultStorageKey,
        score: data.score,
        totalMarks: data.totalMarks,
        correctCount: data.correctCount,
        incorrectCount: data.incorrectCount,
        accuracy: data.accuracy,
        timeTakenSeconds:
          data.timeTakenSeconds ??
          Math.max(0, Math.round((Date.now() - started) / 1000)),
        passingMarks: data.passingMarks ?? data.quiz?.passingMarks ?? passingMarks,
        passed:
          data.passed ??
          (passingMarks == null ? undefined : data.score >= passingMarks),
        topicPerformance: data.topicPerformance,
        weakTopics: data.weakTopics,
        results: data.results,
        retryHref,
      };
      window.sessionStorage.setItem(resultStorageKey, JSON.stringify(stored));
      store.addHistory({
        id: `${resultStorageKey}-${Date.now()}`,
        kind: submitAllUrl ? "quiz" : "mcq",
        slug: historySlug ?? title,
        title,
        score: stored.score,
        total: stored.totalMarks,
        accuracy: stored.accuracy,
        at: new Date().toISOString(),
      });
      store.addAttempts(
        stored.results.flatMap((result) => {
          if (!hasResponse(responses[result.slug])) return [];
          return [
            {
              slug: result.slug,
              subjectSlug: result.subjectSlug,
              subjectTitle: result.subjectTitle,
              topicSlug: result.topicSlug,
              topicTitle: result.topicTitle,
              difficulty: result.difficulty,
              correct: result.correct,
              at: new Date().toISOString(),
            },
          ];
        }),
      );
      router.push(resultHref);
    } catch {
      setError("The assessment could not be submitted.");
      setBusy(false);
    }
  }

  const clock =
    remaining == null
      ? null
      : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="space-y-4">
        <h1 className="font-heading text-xl font-semibold">{title}</h1>
        {clock ? <p className="text-sm font-medium">Time left {clock}</p> : null}
        <QuizNavigation
          total={questions.length}
          current={index}
          answered={answered}
          review={review}
          onSelect={setIndex}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => store.toggleBookmark(question.slug)}
        >
          {store.bookmarks.includes(question.slug) ? "Bookmarked" : "Bookmark"}
        </Button>
      </aside>
      <div className="space-y-4">
        <QuestionCard
          index={index}
          total={questions.length}
          question={question}
          response={
            responses[question.slug] ?? (question.questionType === "multiple" ? [] : "")
          }
          revealed={!timed && Boolean(grades[question.slug])}
          grade={grades[question.slug] ?? null}
          onChange={(response) =>
            setResponses((current) => ({ ...current, [question.slug]: response }))
          }
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={index === 0}
            onClick={() => setIndex((value) => value - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={index === questions.length - 1}
            onClick={() => setIndex((value) => value + 1)}
          >
            Next
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setReview((current) =>
                current.map((item, itemIndex) => (itemIndex === index ? !item : item)),
              )
            }
          >
            {review[index] ? "Unmark review" : "Mark for review"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              setResponses((current) => ({
                ...current,
                [question.slug]: question.questionType === "multiple" ? [] : "",
              }))
            }
          >
            Clear answer
          </Button>
          {timed ? null : (
            <Button type="button" onClick={() => void gradeCurrent()} disabled={busy}>
              Submit answer
            </Button>
          )}
          <Button type="button" onClick={() => void finish()} disabled={busy}>
            {timed ? "Submit assessment" : "Finish and score"}
          </Button>
        </div>
        {timed ? (
          <p className="text-sm text-muted-foreground">
            Answers and explanations stay hidden until you submit.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function hasResponse(response: string | string[] | undefined): boolean {
  if (Array.isArray(response)) return response.length > 0;
  return Boolean(response && response.trim());
}
