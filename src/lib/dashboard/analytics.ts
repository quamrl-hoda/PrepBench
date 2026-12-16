import { completionId } from "@/lib/learning-progress";
import {
  dayKey,
  shiftDay,
  studyStreaks,
  type ActivityEvent,
} from "@/lib/dashboard/activity";
import { completionStats } from "@/services/roadmap-query";
import type { PracticeAttempt, PracticeHistoryItem } from "@/hooks/use-practice-store";
import type { InterviewSession } from "@/hooks/use-interview-store";
import type { RecentTopic } from "@/lib/learning-storage";
import type { DashboardCatalog, DashboardSubject } from "@/lib/dashboard/catalog";

export type DatedItem = {
  id: string;
  kind: "lesson" | "exercise" | "mcq" | "quiz" | "interview" | "roadmap";
  title: string;
  href: string;
  at: string;
  detail?: string;
};

export function percent(part: number, total: number): number | null {
  if (total <= 0 || part < 0) return null;
  return Math.round((part / total) * 100);
}

export function topicRef(subjectSlug: string, topicSlug: string): string {
  return completionId(subjectSlug, topicSlug);
}

export function learningTotals(catalog: DashboardCatalog, completed: string[]) {
  const done = new Set(completed);
  const subjects = catalog.subjects.map((subject) => subjectProgress(subject, done));
  const topics = subjects.reduce((total, subject) => total + subject.total, 0);
  const completedTopics = subjects.reduce((total, subject) => total + subject.done, 0);
  const modules = subjects.flatMap((subject) => subject.modules);
  return {
    subjects,
    topics,
    completedTopics,
    percent: percent(completedTopics, topics),
    subjectsStarted: subjects.filter((subject) => subject.done > 0).length,
    subjectsCompleted: subjects.filter((subject) => subject.complete).length,
    modulesStarted: modules.filter((module) => module.done > 0).length,
    modulesCompleted: modules.filter((module) => module.complete).length,
  };
}

function subjectProgress(subject: DashboardSubject, done: Set<string>) {
  const modules = subject.modules.map((module) => {
    const total = module.topics.length;
    const finished = module.topics.filter((topic) =>
      done.has(topicRef(subject.slug, topic.slug)),
    ).length;
    return {
      slug: module.slug,
      title: module.title,
      topics: module.topics,
      done: finished,
      total,
      percent: percent(finished, total),
      complete: total > 0 && finished === total,
    };
  });
  const total = modules.reduce((sum, module) => sum + module.total, 0);
  const finished = modules.reduce((sum, module) => sum + module.done, 0);
  return {
    slug: subject.slug,
    title: subject.title,
    done: finished,
    total,
    percent: percent(finished, total),
    complete: total > 0 && finished === total,
    modules,
  };
}

export function inProgressTopics(
  catalog: DashboardCatalog,
  completed: string[],
  recent: RecentTopic[],
) {
  const done = new Set(completed);
  return recent.filter(
    (topic) => !done.has(topicRef(topic.subjectSlug, topic.topicSlug)),
  );
}

export function practiceTotals(
  catalog: DashboardCatalog,
  solved: string[],
  history: PracticeHistoryItem[],
) {
  const done = new Set(solved);
  const published = catalog.exercises;
  const solvedRows = published.filter((exercise) => done.has(exercise.slug));
  const attemptedSlugs = new Set(
    history
      .filter(
        (item) =>
          item.kind === "exercise" &&
          published.some((exercise) => exercise.slug === item.slug),
      )
      .map((item) => item.slug),
  );
  for (const slug of solved) {
    if (published.some((exercise) => exercise.slug === slug)) attemptedSlugs.add(slug);
  }
  const byDifficulty = { easy: 0, medium: 0, hard: 0 };
  for (const exercise of solvedRows) byDifficulty[exercise.difficulty] += 1;
  const bySubject = catalog.subjects
    .map((subject) => {
      const rows = published.filter(
        (exercise) => exercise.subjectSlug === subject.slug,
      );
      const finished = rows.filter((exercise) => done.has(exercise.slug)).length;
      return {
        slug: subject.slug,
        title: subject.title,
        solved: finished,
        total: rows.length,
      };
    })
    .filter((subject) => subject.total > 0);
  const byTopic = new Map<string, { title: string; solved: number; total: number }>();
  for (const exercise of published) {
    const key = `${exercise.subjectSlug}:${exercise.topicSlug}`;
    const current = byTopic.get(key) ?? {
      title: exercise.topicTitle,
      solved: 0,
      total: 0,
    };
    current.total += 1;
    if (done.has(exercise.slug)) current.solved += 1;
    byTopic.set(key, current);
  }
  return {
    solved: solvedRows.length,
    available: published.length,
    attempted: attemptedSlugs.size,
    unsolved: published.filter((exercise) => !done.has(exercise.slug)),
    percent: percent(solvedRows.length, published.length),
    byDifficulty,
    bySubject,
    byTopic: [...byTopic.values()],
    submissions: history.filter((item) => item.kind === "exercise"),
  };
}

export function assessmentTotals(
  attempts: PracticeAttempt[],
  history: PracticeHistoryItem[],
) {
  const answered = attempts.filter(
    (item) => item.correct === true || item.correct === false,
  );
  const correct = answered.filter((item) => item.correct).length;
  const quizzes = history.filter((item) => item.kind === "quiz" && item.total > 0);
  const quizPercents = quizzes
    .map((item) => percent(item.score, item.total))
    .filter((item): item is number => item != null);
  const topicMap = new Map<
    string,
    { title: string; subject: string; correct: number; total: number }
  >();
  for (const attempt of answered) {
    const key = `${attempt.subjectSlug}:${attempt.topicSlug}`;
    const current = topicMap.get(key) ?? {
      title: attempt.topicTitle,
      subject: attempt.subjectTitle,
      correct: 0,
      total: 0,
    };
    current.total += 1;
    if (attempt.correct) current.correct += 1;
    topicMap.set(key, current);
  }
  const topics = [...topicMap.entries()].map(([key, value]) => ({
    key,
    ...value,
    accuracy: percent(value.correct, value.total),
  }));
  const difficulty = ["beginner", "easy", "medium", "hard", "advanced"]
    .map((level) => {
      const rows = answered.filter((item) => item.difficulty === level);
      const right = rows.filter((item) => item.correct).length;
      return {
        level,
        total: rows.length,
        correct: right,
        accuracy: percent(right, rows.length),
      };
    })
    .filter((item) => item.total > 0);
  return {
    attempted: answered.length,
    correct,
    incorrect: answered.length - correct,
    accuracy: percent(correct, answered.length),
    quizzesCompleted: quizzes.length,
    quizAverage:
      quizPercents.length === 0
        ? null
        : Math.round(
            quizPercents.reduce((sum, item) => sum + item, 0) / quizPercents.length,
          ),
    quizBest: quizPercents.length === 0 ? null : Math.max(...quizPercents),
    quizzes,
    topics,
    weakTopics: topics.filter(
      (topic) => topic.total >= 2 && (topic.accuracy ?? 100) < 60,
    ),
    difficulty,
  };
}

export function interviewTotals(sessions: InterviewSession[]) {
  const submitted = sessions.filter((session) => Boolean(session.submittedAt));
  return {
    completed: submitted.length,
    byKind: countKinds(submitted),
    withModel: submitted.filter(
      (session) => Object.keys(session.evaluations ?? {}).length > 0,
    ).length,
    sessions: submitted,
  };
}

function countKinds(sessions: InterviewSession[]) {
  const counts = new Map<string, number>();
  for (const session of sessions)
    counts.set(session.kind || "mixed", (counts.get(session.kind || "mixed") ?? 0) + 1);
  return [...counts.entries()].map(([kind, count]) => ({ kind, count }));
}

export function modelScore(session: InterviewSession): number | null {
  const answered = session.questions.filter(
    (question) => (session.answers[question.slug] ?? "").trim().length > 0,
  );
  if (answered.length === 0) return null;
  const scores = answered.map(
    (question) => session.evaluations?.[question.slug]?.technicalAccuracy,
  );
  if (scores.some((score) => typeof score !== "number")) return null;
  return Math.round(
    scores.reduce((sum, score) => sum + (score ?? 0), 0) / scores.length,
  );
}

export function selfScore(session: InterviewSession): number | null {
  const values = Object.values(session.selfRatings ?? {}).filter(
    (value) => typeof value === "number",
  );
  if (values.length === 0) return null;
  return (
    Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) /
    10
  );
}

export function revisionTopics(sessions: InterviewSession[]): string[] {
  const topics = new Set<string>();
  for (const session of sessions) {
    for (const evaluation of Object.values(session.evaluations ?? {})) {
      for (const topic of [
        ...(evaluation.revisionTopics ?? []),
        ...(evaluation.missingConcepts ?? []),
      ]) {
        if (topic.trim()) topics.add(topic.trim());
      }
    }
  }
  return [...topics].slice(0, 8);
}

export function roadmapRows(
  catalog: DashboardCatalog,
  followed: string[],
  checks: Record<string, string[]>,
  projects: Record<string, string[]>,
  lastStage: Record<string, string>,
) {
  return catalog.roadmaps
    .filter((roadmap) => followed.includes(roadmap.slug))
    .map((roadmap) => {
      const stats = completionStats(
        roadmap,
        checks[roadmap.slug] ?? [],
        projects[roadmap.slug] ?? [],
      );
      return {
        roadmap,
        stats,
        stageSlug: lastStage[roadmap.slug] || stats.currentSlug,
        projectsDone: (projects[roadmap.slug] ?? []).length,
      };
    });
}

export function activityFeed(input: {
  catalog: DashboardCatalog;
  activity: ActivityEvent[];
  history: PracticeHistoryItem[];
  attempts: PracticeAttempt[];
  sessions: InterviewSession[];
}): DatedItem[] {
  const items: DatedItem[] = [];
  for (const event of input.activity) {
    items.push({
      id: `${event.kind}:${event.ref}`,
      kind: event.kind === "lesson" ? "lesson" : "roadmap",
      title: event.title,
      href: event.href,
      at: event.at,
    });
  }
  for (const item of input.history) {
    if (item.kind === "exercise" && item.accepted !== false) {
      const exercise = input.catalog.exercises.find((row) => row.slug === item.slug);
      items.push({
        id: item.id,
        kind: "exercise",
        title: item.title,
        href: exercise ? `/practice/${exercise.slug}` : "/practice",
        at: item.at,
        detail: "Accepted submission",
      });
    } else if (item.kind === "quiz") {
      items.push({
        id: item.id,
        kind: "quiz",
        title: item.title,
        href: `/practice/quiz/${item.slug}`,
        at: item.at,
        detail: `${item.score}/${item.total}`,
      });
    } else {
      items.push({
        id: item.id,
        kind: "mcq",
        title: item.title,
        href: "/practice/mcq",
        at: item.at,
        detail: `${item.score}/${item.total}`,
      });
    }
  }
  for (const session of input.sessions) {
    if (!session.submittedAt) continue;
    items.push({
      id: session.id,
      kind: "interview",
      title: `${labelKind(session.kind)} mock interview`,
      href: `/interview/mock/${session.id}/result`,
      at: session.submittedAt,
    });
  }
  return items
    .filter((item) => !Number.isNaN(Date.parse(item.at)))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function studyDays(items: DatedItem[], timeZone: string): string[] {
  return items.map((item) => dayKey(item.at, timeZone)).filter(Boolean);
}

export function weekCounts(items: DatedItem[], today: string, timeZone: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(today, index - 6);
    const count = items.filter((item) => dayKey(item.at, timeZone) === day).length;
    return { day, count };
  });
}

export function monthCounts(items: DatedItem[], today: string, timeZone: string) {
  const [year, month] = today.split("-").map(Number);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: last }, (_, index) => {
    const day = `${today.slice(0, 8)}${String(index + 1).padStart(2, "0")}`;
    const count = items.filter((item) => dayKey(item.at, timeZone) === day).length;
    return { day, count };
  });
}

export function mostStudied(items: DatedItem[], catalog: DashboardCatalog) {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.kind !== "lesson") continue;
    const subject = item.href.split("/")[2];
    if (!subject) continue;
    counts.set(subject, (counts.get(subject) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([slug, count]) => ({
      slug,
      title: catalog.subjects.find((subject) => subject.slug === slug)?.title ?? slug,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function streaksFrom(items: DatedItem[], today: string, timeZone: string) {
  return studyStreaks(studyDays(items, timeZone), today);
}

function labelKind(kind: string): string {
  if (kind === "hr") return "HR";
  if (kind === "dsa") return "DSA";
  return kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : "Mixed";
}

export { labelKind };
