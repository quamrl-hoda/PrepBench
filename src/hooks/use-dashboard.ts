"use client";

import { useSyncExternalStore } from "react";

import { useActivityLog } from "@/lib/dashboard/activity-log";
import { dayKey } from "@/lib/dashboard/activity";
import {
  activityFeed,
  assessmentTotals,
  inProgressTopics,
  interviewTotals,
  learningTotals,
  mostStudied,
  monthCounts,
  practiceTotals,
  roadmapRows,
  streaksFrom,
  weekCounts,
} from "@/lib/dashboard/analytics";
import type { DashboardCatalog } from "@/lib/dashboard/catalog";
import { buildRecommendations } from "@/lib/dashboard/recommendations";
import { useInterviewStore } from "@/hooks/use-interview-store";
import {
  useBookmarks,
  useCompletedTopics,
  useRecentTopics,
} from "@/hooks/use-learning-store";
import { usePracticeStore } from "@/hooks/use-practice-store";
import { useRoadmapStore } from "@/hooks/use-roadmap-store";

const subscribe = () => () => {};

export function useDashboardModel(catalog: DashboardCatalog) {
  const completed = useCompletedTopics();
  const recent = useRecentTopics();
  const bookmarks = useBookmarks();
  const practice = usePracticeStore();
  const interview = useInterviewStore();
  const roadmap = useRoadmapStore();
  const activity = useActivityLog();
  const timeZone = useSyncExternalStore(
    subscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC",
  );
  const today = useSyncExternalStore(
    subscribe,
    () =>
      dayKey(
        new Date().toISOString(),
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      ),
    () => "",
  );
  const learning = learningTotals(catalog, completed.ids);
  const practiceStats = practiceTotals(catalog, practice.solved, practice.history);
  const assessments = assessmentTotals(practice.attempts, practice.history);
  const interviews = interviewTotals(interview.sessions);
  const roads = roadmapRows(
    catalog,
    roadmap.followed,
    roadmap.checks,
    roadmap.projects,
    roadmap.lastStage,
  );
  const feed = activityFeed({
    catalog,
    activity,
    history: practice.history,
    attempts: practice.attempts,
    sessions: interview.sessions,
  });
  const ready = today.length === 10;
  return {
    catalog,
    ready,
    today,
    timeZone,
    completed,
    recent,
    bookmarks,
    practice,
    interview,
    roadmap,
    learning,
    practiceStats,
    assessments,
    interviews,
    roads,
    feed,
    openTopics: inProgressTopics(catalog, completed.ids, recent.recent),
    studied: mostStudied(feed, catalog),
    week: ready ? weekCounts(feed, today, timeZone) : [],
    month: ready ? monthCounts(feed, today, timeZone) : [],
    streaks: ready
      ? streaksFrom(feed, today, timeZone)
      : { current: 0, longest: 0, activeDays: 0 },
    recommendations: buildRecommendations({
      catalog,
      completed: completed.ids,
      recent: recent.recent,
      solved: practice.solved,
      weak: assessments.weakTopics,
      sessions: interview.sessions,
      followed: roadmap.followed,
      checks: roadmap.checks,
      lessonsDone: completed.ids,
      exercisesDone: practice.solved,
      questionsPrepared: interview.completed,
      quizzesTaken: practice.history
        .filter((item) => item.kind === "quiz")
        .map((item) => item.slug),
    }),
  };
}

export type DashboardModel = ReturnType<typeof useDashboardModel>;
