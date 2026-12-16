import { verdictLabels } from "@/components/practice/labels";
import type { ExerciseRunReport, PublicTestCase } from "@/types/practice";

export function TestCasePanel({
  samples,
  report,
}: {
  samples: PublicTestCase[];
  report: ExerciseRunReport | null;
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Sample tests</h2>
      <p className="text-xs text-muted-foreground">
        Comparison trims trailing spaces on each line and ignores a missing final newline. Hidden tests stay on the server.
      </p>
      {samples.map((sample) => {
        const result = report?.tests.find((test) => test.order === sample.order);
        return (
          <div key={sample.order} className="space-y-2 rounded-xl border border-border p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">Sample {sample.order}</span>
              {result ? <span>{verdictLabels[result.verdict]}</span> : null}
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap text-muted-foreground">Input{`\n${sample.input}`}</pre>
            <pre className="overflow-x-auto whitespace-pre-wrap text-muted-foreground">
              Expected{`\n${sample.expectedOutput}`}
            </pre>
            {result?.actualOutput != null ? (
              <pre className="overflow-x-auto whitespace-pre-wrap">Actual{`\n${result.actualOutput}`}</pre>
            ) : null}
          </div>
        );
      })}
      {report?.tests.some((test) => test.hidden) ? (
        <ul className="space-y-1 text-sm text-muted-foreground">
          {report.tests
            .filter((test) => test.hidden)
            .map((test) => (
              <li key={test.order}>
                Hidden test {test.order}: {verdictLabels[test.verdict]}
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}
