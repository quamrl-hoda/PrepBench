import { topicRef } from "@/lib/dashboard/analytics";
import type { DashboardCatalog } from "@/lib/dashboard/catalog";
import { recommendNext } from "@/services/roadmap-query";
import type { InterviewSession } from "@/hooks/use-interview-store";
import type { RecentTopic } from "@/lib/learning-storage";

export type Recommendation = {
  title: string;
  reason: string;
  subject: string;
  difficulty: string;
  href: string;
  action: string;
};

export function buildRecommendations(input: {
  catalog: DashboardCatalog;
  completed: string[];
  recent: RecentTopic[];
  solved: string[];
  weak: Array<{ title: string; subject: string; key: string }>;
  sessions: InterviewSession[];
  followed: string[];
  checks: Record<string, string[]>;
  lessonsDone: string[];
  exercisesDone: string[];
  questionsPrepared: string[];
  quizzesTaken: string[];
}): Recommendation[] {
  const done = new Set(input.completed);
  const items: Recommendation[] = [];
  const seen = new Set<string>();
  const add = (item: Recommendation) => {
    if (seen.has(item.href)) return;
    seen.add(item.href);
    items.push(item);
  };

  const last = input.recent[0];
  if (last && !done.has(topicRef(last.subjectSlug, last.topicSlug))) {
    add({
      title: `Continue ${last.title}`,
      reason: "You opened this lesson and have not marked it complete.",
      subject: last.subjectSlug,
      difficulty: "",
      href: last.href,
      action: "Continue lesson",
    });
  }

  for (const subject of input.catalog.subjects) {
    for (const syllabusModule of subject.modules) {
      const next = syllabusModule.topics.find(
        (topic) => !done.has(topicRef(subject.slug, topic.slug)),
      );
      const started = syllabusModule.topics.some((topic) =>
        done.has(topicRef(subject.slug, topic.slug)),
      );
      if (started && next) {
        add({
          title: next.title,
          reason: `${syllabusModule.title} still has an unmarked topic.`,
          subject: subject.title,
          difficulty: "",
          href: `/learn/${subject.slug}/${next.slug}`,
          action: "Continue module",
        });
        break;
      }
    }
  }

  for (const topic of input.weak) {
    const [subjectSlug, topicSlug] = topic.key.split(":");
    add({
      title: `Revise ${topic.title}`,
      reason:
        "Fewer than 60% of the answers you submitted for this topic were correct, across at least two questions.",
      subject: topic.subject,
      difficulty: "",
      href:
        subjectSlug && topicSlug
          ? `/learn/${subjectSlug}/${topicSlug}`
          : "/practice/mcq",
      action: "Revise topic",
    });
  }

  const unsolved =
    input.solved.length > 0
      ? input.catalog.exercises.find(
          (exercise) => !input.solved.includes(exercise.slug),
        )
      : undefined;
  if (unsolved) {
    add({
      title: unsolved.title,
      reason: "This published exercise is not in the accepted set on this browser.",
      subject: unsolved.subjectTitle,
      difficulty: unsolved.difficulty,
      href: `/practice/${unsolved.slug}`,
      action: "Practise exercise",
    });
  }

  const quiz =
    input.completed.length > 0 || input.quizzesTaken.length > 0
      ? input.catalog.quizzes.find((item) => !input.quizzesTaken.includes(item.slug))
      : undefined;
  if (quiz) {
    add({
      title: quiz.title,
      reason: "This quiz has no saved submission on this browser.",
      subject: quiz.subjectSlug,
      difficulty: "",
      href: `/practice/quiz/${quiz.slug}`,
      action: "Take quiz",
    });
  }

  const feedback = input.sessions.find(
    (session) =>
      session.submittedAt && Object.keys(session.evaluations ?? {}).length > 0,
  );
  if (feedback) {
    add({
      title: "Review interview feedback",
      reason: "A submitted mock interview on this browser has model feedback.",
      subject: feedback.kind,
      difficulty: feedback.difficulty,
      href: `/interview/mock/${feedback.id}/result`,
      action: "Open feedback",
    });
  }

  const roadmap = input.catalog.roadmaps.find((item) =>
    input.followed.includes(item.slug),
  );
  if (roadmap) {
    const next = recommendNext(roadmap, input.checks[roadmap.slug] ?? [], {
      lessons: input.lessonsDone,
      exercises: input.exercisesDone,
      questions: input.questionsPrepared,
    });
    add({
      title: next.title,
      reason: next.reason,
      subject: roadmap.title,
      difficulty: "",
      href: next.href,
      action: "Continue roadmap",
    });
  }

  if (items.length === 0) {
    const first = input.catalog.subjects[0]?.modules[0]?.topics[0];
    const subject = input.catalog.subjects[0];
    if (first && subject) {
      add({
        title: first.title,
        reason: "No lesson is marked complete on this browser yet.",
        subject: subject.title,
        difficulty: "",
        href: `/learn/${subject.slug}/${first.slug}`,
        action: "Start a lesson",
      });
    }
    const exercise = input.catalog.exercises[0];
    if (exercise) {
      add({
        title: exercise.title,
        reason: "No coding problem is marked accepted on this browser yet.",
        subject: exercise.subjectTitle,
        difficulty: exercise.difficulty,
        href: `/practice/${exercise.slug}`,
        action: "Start practising",
      });
    }
    add({
      title: "Interview preparation",
      reason: "No mock interview is saved on this browser yet.",
      subject: "",
      difficulty: "",
      href: "/interview",
      action: "Open interview prep",
    });
  }

  return items.slice(0, 6);
}
