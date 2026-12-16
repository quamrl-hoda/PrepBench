"use client";

import { difficultyClass, formatDifficulty } from "@/components/practice/labels";
import type { GradeResult, PublicQuestion } from "@/types/practice";

export function QuestionCard({
  index,
  total,
  question,
  response,
  revealed,
  grade,
  onChange,
}: {
  index: number;
  total: number;
  question: PublicQuestion;
  response: string | string[];
  revealed: boolean;
  grade: GradeResult | null;
  onChange: (response: string | string[]) => void;
}) {
  const selected = Array.isArray(response) ? response : response ? [response] : [];
  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium">
          Question {index + 1} of {total}
        </span>
        <span className={`rounded-full px-2 py-0.5 font-medium ${difficultyClass[question.difficulty]}`}>
          {formatDifficulty(question.difficulty)}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5">{question.marks} mark{question.marks === 1 ? "" : "s"}</span>
      </div>
      <h2 className="text-lg font-medium leading-7">{question.questionText}</h2>
      {question.code ? (
        <pre className="overflow-x-auto rounded-xl bg-muted p-3 text-sm">
          <code>{question.code}</code>
        </pre>
      ) : null}
      {question.questionType === "fill_blank" ? (
        <input
          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          value={typeof response === "string" ? response : ""}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Answer"
          placeholder="Your answer"
        />
      ) : (
        <ul className="space-y-2">
          {question.options.map((option) => {
            const checked = selected.includes(option.id);
            const multiple = question.questionType === "multiple";
            return (
              <li key={option.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border px-3 py-2">
                  <input
                    type={multiple ? "checkbox" : "radio"}
                    name={question.slug}
                    checked={checked}
                    onChange={() => {
                      if (multiple) {
                        onChange(checked ? selected.filter((id) => id !== option.id) : [...selected, option.id]);
                      } else {
                        onChange(option.id);
                      }
                    }}
                  />
                  <span>{option.text}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {revealed && grade ? (
        <div className="space-y-2 rounded-xl bg-muted/50 p-4 text-sm">
          <p className="font-medium">{grade.correct ? "Correct" : "Incorrect"}</p>
          <p>
            Correct answer:{" "}
            {question.questionType === "fill_blank"
              ? grade.correctOptionIds.join(" or ")
              : grade.correctOptionIds
                  .map((id) => question.options.find((option) => option.id === id)?.text ?? id)
                  .join(", ")}
          </p>
          <p>{grade.explanation}</p>
          {grade.distractorNotes.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {grade.distractorNotes.map((note) => (
                <li key={note.optionId}>
                  {question.options.find((option) => option.id === note.optionId)?.text ?? note.optionId}: {note.reason}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-muted-foreground">
            {grade.subjectTitle} · {grade.topicTitle}. Revise {grade.topicTitle} if this was unfamiliar.
          </p>
        </div>
      ) : null}
    </article>
  );
}
