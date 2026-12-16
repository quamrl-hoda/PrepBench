import Link from "next/link";

import type { Recommendation } from "@/services/roadmap-query";

export function RoadmapRecommendation({
  recommendation,
}: {
  recommendation: Recommendation;
}) {
  return (
    <section className="rounded-xl border border-border p-4 text-sm">
      <h2 className="font-heading text-lg font-semibold">Next step</h2>
      <p className="mt-2">
        <Link
          className="text-primary underline-offset-4 hover:underline"
          href={recommendation.href}
        >
          {recommendation.title}
        </Link>
      </p>
      <p className="mt-2 text-muted-foreground">{recommendation.reason}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        This suggestion uses your marks on this browser. It does not call a model and it
        does not predict a job.
      </p>
    </section>
  );
}
