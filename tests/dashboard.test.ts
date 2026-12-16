import assert from "node:assert/strict";
import test from "node:test";

import {
  appendActivity,
  dayKey,
  parseActivity,
  shiftDay,
  studyStreaks,
} from "../src/lib/dashboard/activity";
import {
  assessmentTotals,
  learningTotals,
  percent,
  practiceTotals,
} from "../src/lib/dashboard/analytics";
import { buildRecommendations } from "../src/lib/dashboard/recommendations";
import type { DashboardCatalog } from "../src/lib/dashboard/catalog";

const catalog: DashboardCatalog = {
  subjects: [
    {
      slug: "python",
      title: "Python",
      modules: [
        {
          slug: "basics",
          title: "Basics",
          topics: [
            { slug: "syntax", title: "Syntax" },
            { slug: "variables", title: "Variables" },
          ],
        },
      ],
    },
  ],
  exercises: [
    {
      slug: "python-sum",
      title: "Sum",
      difficulty: "easy",
      subjectSlug: "python",
      subjectTitle: "Python",
      topicSlug: "syntax",
      topicTitle: "Syntax",
    },
    {
      slug: "python-hard",
      title: "Hard",
      difficulty: "hard",
      subjectSlug: "python",
      subjectTitle: "Python",
      topicSlug: "variables",
      topicTitle: "Variables",
    },
  ],
  quizzes: [
    {
      slug: "python-fundamentals",
      title: "Python fundamentals",
      subjectSlug: "python",
    },
  ],
  questions: [],
  interviewQuestions: [],
  roadmaps: [],
};

test("percent is empty when there is nothing to divide", () => {
  assert.equal(percent(1, 0), null);
  assert.equal(percent(1, 2), 50);
});

test("learning counts only marked topics", () => {
  const stats = learningTotals(catalog, ["python:syntax"]);
  assert.equal(stats.completedTopics, 1);
  assert.equal(stats.percent, 50);
  assert.equal(stats.subjectsStarted, 1);
  assert.equal(stats.subjectsCompleted, 0);
  assert.equal(stats.modulesCompleted, 0);
});

test("a failed submission is not solved", () => {
  const stats = practiceTotals(
    catalog,
    [],
    [
      {
        id: "1",
        kind: "exercise",
        slug: "python-sum",
        title: "Sum",
        score: 0,
        total: 2,
        accuracy: 0,
        at: "2026-12-16T10:00:00.000Z",
        accepted: false,
      },
    ],
  );
  assert.equal(stats.solved, 0);
  assert.equal(stats.attempted, 1);
});

test("accuracy ignores a zero attempt list and uses only stored answers", () => {
  const empty = assessmentTotals([], []);
  assert.equal(empty.accuracy, null);
  const scored = assessmentTotals(
    [
      {
        slug: "a",
        subjectSlug: "python",
        subjectTitle: "Python",
        topicSlug: "syntax",
        topicTitle: "Syntax",
        difficulty: "easy",
        correct: true,
        at: "2026-12-16T10:00:00.000Z",
      },
      {
        slug: "b",
        subjectSlug: "python",
        subjectTitle: "Python",
        topicSlug: "syntax",
        topicTitle: "Syntax",
        difficulty: "easy",
        correct: false,
        at: "2026-12-16T10:01:00.000Z",
      },
    ],
    [
      {
        id: "q",
        kind: "quiz",
        slug: "python-fundamentals",
        title: "Python fundamentals",
        score: 1,
        total: 2,
        accuracy: 50,
        at: "2026-12-16T10:02:00.000Z",
      },
    ],
  );
  assert.equal(scored.accuracy, 50);
  assert.equal(scored.incorrect, 1);
  assert.equal(scored.quizAverage, 50);
  assert.equal(scored.weakTopics[0]?.title, "Syntax");
});

test("streaks use the local day and skip a gap", () => {
  assert.equal(dayKey("2026-12-16T18:30:00.000Z", "Asia/Kolkata"), "2026-12-17");
  assert.equal(shiftDay("2026-12-16", 1), "2026-12-17");
  const streaks = studyStreaks(
    ["2026-12-14", "2026-12-15", "2026-12-17"],
    "2026-12-17",
  );
  assert.equal(streaks.current, 1);
  assert.equal(streaks.longest, 2);
  assert.equal(streaks.activeDays, 3);
});

test("corrupt activity is ignored and a repeat completion is not duplicated", () => {
  assert.deepEqual(parseActivity("{"), []);
  const once = appendActivity([], {
    kind: "lesson",
    ref: "python:syntax",
    title: "Syntax",
    href: "/learn/python/syntax",
    at: "2026-12-16T00:00:00.000Z",
  });
  const twice = appendActivity(once, {
    kind: "lesson",
    ref: "python:syntax",
    title: "Syntax",
    href: "/learn/python/syntax",
    at: "2026-12-17T00:00:00.000Z",
  });
  assert.equal(twice.length, 1);
});

test("an empty browser gets a starting recommendation instead of a score", () => {
  const items = buildRecommendations({
    catalog,
    completed: [],
    recent: [],
    solved: [],
    weak: [],
    sessions: [],
    followed: [],
    checks: {},
    lessonsDone: [],
    exercisesDone: [],
    questionsPrepared: [],
    quizzesTaken: [],
  });
  assert.equal(items[0]?.href, "/learn/python/syntax");
  assert.equal(
    items.some((item) => item.title.includes("%")),
    false,
  );
});
