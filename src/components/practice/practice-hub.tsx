"use client";

import { useMemo, useState } from "react";

import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { practiceQuestions, practiceSets } from "@/data/mock/practice";

export function PracticeHub() {
  const [activeSetId, setActiveSetId] = useState(practiceSets[0]?.id ?? "");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const questions = useMemo(
    () => practiceQuestions.filter((q) => q.setId === activeSetId),
    [activeSetId],
  );

  const score = useMemo(() => {
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    return { correct, total: questions.length };
  }, [answers, questions]);

  return (
    <Container className="space-y-8 py-10">
      <div className="flex flex-wrap gap-2">
        {practiceSets.map((set) => (
          <Button
            key={set.id}
            type="button"
            variant={set.id === activeSetId ? "default" : "outline"}
            onClick={() => {
              setActiveSetId(set.id);
              setAnswers({});
            }}
          >
            {set.title}
          </Button>
        ))}
      </div>

      {score.total > 0 && Object.keys(answers).length === score.total ? (
        <p className="text-sm font-medium text-primary">
          Score: {score.correct}/{score.total} correct
        </p>
      ) : null}

      <ul className="space-y-6">
        {questions.map((q, idx) => (
          <li key={q.id}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  {idx + 1}. {q.prompt}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  const showResult = answers[q.id] !== undefined;
                  const isCorrect = optIdx === q.correctIndex;
                  return (
                    <Button
                      key={opt}
                      type="button"
                      variant={chosen ? "secondary" : "outline"}
                      className="h-auto w-full justify-start whitespace-normal py-2 text-left"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        {opt}
                        {showResult && isCorrect ? (
                          <Badge variant="secondary">Correct</Badge>
                        ) : null}
                      </span>
                    </Button>
                  );
                })}
                {answers[q.id] !== undefined ? (
                  <p className="pt-2 text-sm text-muted-foreground">{q.explanation}</p>
                ) : null}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}