"use client";

import { McqSetup } from "@/components/practice/mcq-setup";
import { PerformanceChart } from "@/components/practice/performance-chart";
import { usePracticeStore } from "@/hooks/use-practice-store";

type OutlineSubject = {
  slug: string;
  title: string;
  categorySlug: string;
  count: number;
  topics: Array<{ slug: string; title: string; moduleSlug: string; count: number }>;
};

export function McqAnalytics({ outline }: { outline: { subjects: OutlineSubject[]; total: number } }) {
  const store = usePracticeStore();
  const byTopic = new Map<string, { label: string; correct: number; total: number }>();
  for (const attempt of store.attempts) {
    const current = byTopic.get(attempt.topicSlug) ?? { label: attempt.topicTitle, correct: 0, total: 0 };
    current.total += 1;
    if (attempt.correct) current.correct += 1;
    byTopic.set(attempt.topicSlug, current);
  }
  const weak = [...byTopic.values()].filter((item) => item.correct < item.total);
  return (
    <div className="space-y-8">
      <McqSetup outline={outline} attempts={store.attempts} />
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Topic performance on this browser</h2>
        <PerformanceChart rows={[...byTopic.values()]} />
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Weak topics</h2>
        {weak.length === 0 ? (
          <p className="text-sm text-muted-foreground">Weak topics show up after an incorrect answer on this browser.</p>
        ) : (
          <ul className="text-sm">
            {weak.map((item) => (
              <li key={item.label}>
                {item.label}: {item.correct}/{item.total}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Bookmarks</h2>
        {store.bookmarks.length === 0 ? (
          <p className="text-sm text-muted-foreground">Bookmark a question during practice to keep it here.</p>
        ) : (
          <ul className="text-sm">
            {store.bookmarks.map((slug) => (
              <li key={slug}>{slug}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
