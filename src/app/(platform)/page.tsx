import { notFound } from "next/navigation";

import { TopicLearningShell } from "@/components/learning/topic-learning-shell";
import { getDefaultLearningSession } from "@/lib/content";

export default function HomePage() {
  const session = getDefaultLearningSession();
  if (!session) notFound();

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <TopicLearningShell
        subject={session.subject}
        topic={session.topic}
        moduleTitle={session.moduleTitle}
      />
    </main>
  );
}