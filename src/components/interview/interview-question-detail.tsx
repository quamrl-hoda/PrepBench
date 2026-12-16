"use client";

import { useEffect, useState } from "react";

import { AIInterviewerPanel } from "@/components/interview/ai-interviewer-panel";
import { InterviewAnswerPanel } from "@/components/interview/interview-answer-panel";
import { Badge } from "@/components/ui/badge";
import { useInterviewStore } from "@/hooks/use-interview-store";
import type { InterviewQuestionRecord } from "@/types/interview";

export function InterviewQuestionDetail({
  question,
  subjectTitle,
}: {
  question: InterviewQuestionRecord;
  subjectTitle: string;
}) {
  const { rememberQuestion } = useInterviewStore();
  const [draft, setDraft] = useState("");
  useEffect(() => {
    rememberQuestion(question.slug);
  }, [question.slug, rememberQuestion]);

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">{question.difficulty}</Badge>
        <Badge variant="outline" className="capitalize">{question.questionType}</Badge>
        <Badge variant="outline">{subjectTitle}</Badge>
      </div>
      <p className="text-base leading-7">{question.questionText}</p>
      {question.whyAsked ? <p className="text-sm text-muted-foreground">Why this is asked: {question.whyAsked}</p> : null}
      {(question.answerStructure ?? []).length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Answer structure</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {(question.answerStructure ?? []).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
      ) : null}
      <InterviewAnswerPanel slug={question.slug} answer={question.sampleAnswer ?? question.answer} />
      {question.explanation.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Explanation</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6">
            {question.explanation.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
      ) : null}
      {question.examples.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Example</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{question.examples.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
      {question.codeExamples.map((example) => (
        <section key={example.language}>
          <h2 className="font-heading text-lg font-semibold">{example.language}</h2>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-muted p-4 text-sm"><code>{example.code}</code></pre>
          <p className="mt-2 text-sm text-muted-foreground">{example.explanation}</p>
        </section>
      ))}
      {question.commonMistakes.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Common mistakes</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{question.commonMistakes.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
      {question.tips.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Tips</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{question.tips.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
      {question.followUpQuestions.length > 0 ? (
        <section>
          <h2 className="font-heading text-lg font-semibold">Follow-up questions</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{question.followUpQuestions.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null}
      {question.exerciseSlug ? (
        <p className="text-sm">
          Practise the related exercise: <a className="text-primary underline-offset-4 hover:underline" href={`/practice/${question.exerciseSlug}`}>{question.exerciseSlug}</a>
        </p>
      ) : null}
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Your wording</h2>
        <p className="text-sm text-muted-foreground">Type your own answer. It stays in this page until you leave. A model review uses only this text.</p>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={6}
          maxLength={4000}
          className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          aria-label="Your answer"
        />
      </section>
      <AIInterviewerPanel questionSlug={question.slug} answer={draft} />
    </article>
  );
}
