import { verdictLabels } from "@/components/practice/labels";
import type { ExerciseRunReport } from "@/types/practice";

export function OutputConsole({ report }: { report: ExerciseRunReport | null }) {
  if (!report) {
    return (
      <div className="rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
        Run or submit to see the sandbox output.
      </div>
    );
  }
  const first = report.tests[0];
  const custom = first?.order === 0;
  const status = custom && report.verdict === "accepted" ? "Finished" : verdictLabels[report.verdict];
  return (
    <div className="space-y-3 rounded-xl bg-zinc-950 p-4 text-sm text-zinc-100">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-medium">{status}</span>
        {report.total > 0 && !custom ? (
          <span className="text-zinc-400">
            {report.passed}/{report.total} tests
          </span>
        ) : null}
        {first?.timeMs != null ? <span className="text-zinc-400">{first.timeMs} ms</span> : null}
        {first?.memoryKb != null ? <span className="text-zinc-400">{first.memoryKb} KB</span> : null}
      </div>
      {report.message ? <p className="text-zinc-300">{report.message}</p> : null}
      {first?.actualOutput ? <pre className="overflow-x-auto whitespace-pre-wrap text-zinc-100">{first.actualOutput}</pre> : null}
      {first?.stderr ? <pre className="overflow-x-auto whitespace-pre-wrap text-rose-300">{first.stderr}</pre> : null}
    </div>
  );
}
