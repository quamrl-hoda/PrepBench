"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { ActivityCalendar } from "@/components/dashboard/activity-calendar";
import { CareerProgressCard } from "@/components/dashboard/career-progress-card";
import { useDashboard } from "@/components/dashboard/dashboard-context";
import { DashboardOverviewCard } from "@/components/dashboard/dashboard-overview-card";
import { useDashboardPrefs } from "@/components/dashboard/dashboard-settings";
import { InterviewAnalytics } from "@/components/dashboard/interview-analytics";
import { LearningProgressCard } from "@/components/dashboard/learning-progress-card";
import { MCQAnalytics } from "@/components/dashboard/mcq-analytics";
import { PracticeAnalytics } from "@/components/dashboard/practice-analytics";
import { QuizHistory } from "@/components/dashboard/quiz-history";
import { RecentActivityList } from "@/components/dashboard/recent-activity-list";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { showPercent } from "@/components/dashboard/format";

const subscribe = () => () => {};

export function UserDashboard() {
  const model = useDashboard();
  const prefs = useDashboardPrefs();
  const dateLabel = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(new Date()),
    () => "",
  );
  const continueLesson = model.recent.lastVisited?.href ?? "/explore";
  const continuePractice = model.practice.lastExercise
    ? `/practice/${model.practice.lastExercise}`
    : "/practice";
  const continueRoadmap = model.roadmap.lastRoadmap
    ? `/roadmaps/${model.roadmap.lastRoadmap}`
    : "/roadmaps";
  const grid = prefs.compact
    ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm text-muted-foreground">{dateLabel}</p>
        <h1 className="font-heading text-3xl font-semibold">Your dashboard</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Counts come from progress saved in this browser. They are not synchronized to
          another device, and nothing here is a sample score.
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            className="rounded-lg bg-primary px-3 py-2 text-primary-foreground"
            href={continueLesson}
          >
            Continue learning
          </Link>
          <Link
            className="rounded-lg border border-border px-3 py-2"
            href={continuePractice}
          >
            Continue practicing
          </Link>
          <Link className="rounded-lg border border-border px-3 py-2" href="/interview">
            Interview preparation
          </Link>
          <Link
            className="rounded-lg border border-border px-3 py-2"
            href={continueRoadmap}
          >
            Career roadmaps
          </Link>
        </div>
      </header>
      <div className={grid}>
        <DashboardOverviewCard
          label="Subjects started"
          value={String(model.learning.subjectsStarted)}
        />
        <DashboardOverviewCard
          label="Lessons completed"
          value={String(model.learning.completedTopics)}
          hint={showPercent(model.learning.percent)}
        />
        <DashboardOverviewCard
          label="Problems solved"
          value={String(model.practiceStats.solved)}
          hint="Accepted only"
        />
        <DashboardOverviewCard
          label="MCQs attempted"
          value={String(model.assessments.attempted)}
          hint={showPercent(model.assessments.accuracy)}
        />
        <DashboardOverviewCard
          label="Quizzes completed"
          value={String(model.assessments.quizzesCompleted)}
        />
        <DashboardOverviewCard
          label="Mock interviews"
          value={String(model.interviews.completed)}
          hint="Submitted sessions"
        />
        <DashboardOverviewCard
          label="Roadmaps followed"
          value={String(model.roads.length)}
        />
        <DashboardOverviewCard
          label="Study streak"
          value={model.ready ? String(model.streaks.current) : "—"}
          hint="Local days with a saved action"
        />
      </div>
      <LearningProgressCard />
      <PracticeAnalytics />
      <MCQAnalytics />
      <QuizHistory />
      <InterviewAnalytics />
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Career progress</h2>
        <CareerProgressCard />
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Recent activity</h2>
        <RecentActivityList />
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Next steps</h2>
        <p className="text-sm text-muted-foreground">
          These suggestions follow rules on this browser’s progress. They do not call a
          model.
        </p>
        <RecommendationCard />
      </section>
      <ActivityCalendar />
    </div>
  );
}
