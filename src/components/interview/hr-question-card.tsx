import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { InterviewQuestionRecord } from "@/types/interview";

export function HRQuestionCard({ question }: { question: InterviewQuestionRecord }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="capitalize">{question.difficulty}</Badge>
          <Badge variant="outline" className="capitalize">{question.questionType}</Badge>
        </div>
        <CardTitle className="text-lg">{question.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm leading-6">
        <p>{question.questionText}</p>
        {question.whyAsked ? <p><span className="font-medium">Why it is asked. </span>{question.whyAsked}</p> : null}
        {(question.answerStructure ?? []).length > 0 ? (
          <div>
            <p className="font-medium">Structure</p>
            <ol className="list-decimal pl-5">{(question.answerStructure ?? []).map((step) => <li key={step}>{step}</li>)}</ol>
          </div>
        ) : null}
        <p><span className="font-medium">A sample, not a script. </span>{question.sampleAnswer ?? question.answer}</p>
        <p className="text-muted-foreground">Use the shape. Change the facts to your own work. Do not memorize the sample.</p>
        <Link className="text-primary underline-offset-4 hover:underline" href={`/interview/question/${question.slug}`}>Open the full notes</Link>
      </CardContent>
    </Card>
  );
}
