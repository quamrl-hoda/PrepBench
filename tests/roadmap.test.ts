import assert from "node:assert/strict";
import test from "node:test";

import { getRoadmapSnapshot } from "../src/data/roadmaps";
import {
  completionStats,
  listRoadmaps,
  recommendNext,
  resourceHref,
} from "../src/services/roadmap-query";

const snapshot = getRoadmapSnapshot();

test("twelve published roadmaps have seven stages and real links", () => {
  assert.equal(snapshot.roadmaps.length, 12);
  const unavailable = snapshot.catalog.filter((item) => item.status === "unavailable");
  assert.ok(unavailable.length > 0);
  for (const slug of unavailable.map((item) => item.slug)) {
    assert.equal(
      snapshot.roadmaps.some((item) => item.slug === slug),
      false,
    );
  }
  for (const roadmap of snapshot.roadmaps) {
    assert.equal(roadmap.stages.length, 7);
    assert.ok(roadmap.projects.length >= 3);
  }
});

test("filters and sort use published data", () => {
  const beginners = listRoadmaps(snapshot, { beginner: true });
  assert.ok(beginners.every((item) => item.beginnerFriendly));
  assert.ok(beginners.some((item) => item.slug === "python-developer"));
  const sql = listRoadmaps(snapshot, { q: "sql", category: "data" });
  assert.ok(sql.every((item) => item.categorySlug === "data"));
  const short = listRoadmaps(snapshot, { sort: "short" });
  assert.ok(short[0].estimatedHours <= short[1].estimatedHours);
  const recent = listRoadmaps(snapshot, { sort: "recent" });
  assert.ok(recent[0].addedOrder >= recent[1].addedOrder);
});

test("completion and the next step stay inside this roadmap", () => {
  const roadmap = snapshot.roadmaps.find((item) => item.slug === "python-developer");
  assert.ok(roadmap);
  const empty = completionStats(roadmap, [], []);
  assert.equal(empty.percent, 0);
  assert.equal(empty.currentTitle, "Foundations");
  const next = recommendNext(roadmap, [], {
    lessons: [],
    exercises: [],
    questions: [],
  });
  assert.match(
    resourceHref({
      kind: "lesson",
      subjectSlug: "python",
      slug: "python-syntax",
      label: "Syntax",
    }),
    /\/learn\/python\/python-syntax/,
  );
  assert.equal(next.href.startsWith("/learn/python/"), true);
  const done = recommendNext(
    roadmap,
    roadmap.stages.flatMap((stage) => stage.checklist.map((item) => item.id)),
    {
      lessons: [
        "python:python-syntax",
        "python:variables",
        "python:data-types",
        "python:if-elif-else",
        "python:for-loops",
        "python:defining-functions",
        "python:lists",
        "python:tuples",
        "python:dictionaries",
        "python:files-and-context-managers",
        "python:try-except-finally",
      ],
      exercises: [
        "python-even-or-odd",
        "python-sum-to-n",
        "python-count-vowels",
        "python-sum-of-two",
      ],
      questions: [
        "py-list-vs-tuple",
        "py-mutable-default",
        "hr-tell-me-about-yourself",
      ],
    },
  );
  assert.match(done.reason, /checklist/i);
});
