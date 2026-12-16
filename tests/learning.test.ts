import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getCurriculumSnapshot } from "../src/data/curriculum";
import { highlight, tokensToText } from "../src/lib/highlight";
import { normalizeLessonBody } from "../src/lib/lesson-body";
import { completionStats, flattenTopics, topicNeighbors } from "../src/lib/learning-progress";
import {
  parseBookmarks,
  parseCompleted,
  parseLastVisited,
  parseNotes,
  rememberVisit,
  toggleBookmark,
  toggleMembership,
} from "../src/lib/learning-storage";
import { parseMarkdown } from "../src/lib/markdown";
import { getTopic } from "../src/services/curriculum-query";

const snapshot = getCurriculumSnapshot();

describe("lesson content", () => {
  it("publishes a full lesson for each foundational topic", () => {
    const keys = [
      "python:introduction-to-python",
      "python:features-of-python",
      "python:installing-python",
      "python:python-syntax",
      "python:first-python-program",
      "java:what-java-is",
      "java:writing-and-compiling",
      "java:variables-and-types",
      "sql:creating-tables",
      "sql:select-and-projection",
      "sql:inner-joins",
      "dsa:big-o-notation",
      "dsa:arrays",
      "dsa:stacks",
    ];
    for (const key of keys) {
      const [subjectSlug, topicSlug] = key.split(":");
      const lesson = snapshot.lessons.find((item) => item.subjectSlug === subjectSlug && item.topicSlug === topicSlug);
      assert.ok(lesson, key);
      assert.equal(lesson.depth, "full");
      assert.ok(lesson.revision);
      assert.ok(lesson.questions.length >= 2);
      assert.ok(lesson.commonMistakes.length >= 1);
      assert.ok(lesson.codeExamples.every((example) => example.explanation.length > 0));
    }
  });

  it("keeps later topics concise instead of pretending they are full lessons", () => {
    const variables = snapshot.lessons.find((lesson) => lesson.subjectSlug === "python" && lesson.topicSlug === "variables");
    assert.ok(variables);
    assert.equal(variables.depth, "concise");
    assert.equal(variables.questions.length, 0);
  });

  it("loads the full lesson through the topic query", () => {
    const detail = getTopic(snapshot, "introduction-to-python", "python");
    assert.ok(detail && !("error" in detail));
    if (!detail || "error" in detail) return;
    assert.equal(detail.subjectDescription.length > 0, true);
    assert.equal(detail.lesson?.depth, "full");
    assert.equal(detail.lesson?.codeExamples[0]?.expectedOutput, "PrepBench");
  });

  it("drops a lesson record that has no introduction", () => {
    assert.equal(normalizeLessonBody({ theorySections: [] }), null);
  });
});

describe("markdown", () => {
  it("renders the safe subset and keeps raw html as text", () => {
    const blocks = parseMarkdown(
      "## Title\n\n<script>alert(1)</script>\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n> **Warning:** careful\n\n```python\nprint(1)\n```\n\n![diagram](javascript:alert(1))\n",
    );
    assert.equal(blocks[0]?.type, "heading");
    const paragraph = blocks.find((block) => block.type === "paragraph" && block.inlines.some((inline) => inline.type === "text" && inline.value.includes("<script>")));
    assert.ok(paragraph);
    assert.equal(blocks.some((block) => block.type === "ul"), true);
    assert.equal(blocks.some((block) => block.type === "table"), true);
    const callout = blocks.find((block) => block.type === "callout");
    assert.equal(callout?.type === "callout" && callout.kind, "warning");
    assert.equal(blocks.some((block) => block.type === "code"), true);
    assert.equal(
      blocks.some((block) => block.type === "image"),
      false,
    );
    assert.equal(
      blocks.some((block) => block.type === "paragraph" && block.inlines.some((inline) => inline.type === "text" && inline.value === "diagram")),
      true,
    );
  });
});

describe("highlight", () => {
  it("round-trips source and marks keywords, strings, and comments", () => {
    const code = 'def greet():\n    return "hi"  # done\n';
    const tokens = highlight(code, "python");
    assert.equal(tokensToText(tokens), code);
    assert.equal(tokens.some((token) => token.kind === "keyword" && token.text === "def"), true);
    assert.equal(tokens.some((token) => token.kind === "string" && token.text === '"hi"'), true);
    assert.equal(tokens.some((token) => token.kind === "comment" && token.text.includes("# done")), true);
    assert.equal(tokensToText(highlight("SELECT id FROM students; -- row", "sql")), "SELECT id FROM students; -- row");
  });
});

describe("learning progress and storage", () => {
  it("walks published order and stops at the ends", () => {
    const detail = getTopic(snapshot, "introduction-to-python", "python");
    assert.ok(detail && !("error" in detail));
    if (!detail || "error" in detail) return;
    const topics = flattenTopics(detail.modules);
    const first = topicNeighbors(topics, topics[0].slug);
    assert.equal(first.previous, null);
    assert.ok(first.next);
    const last = topicNeighbors(topics, topics[topics.length - 1].slug);
    assert.equal(last.next, null);
    assert.equal(last.isLast, true);
  });

  it("counts completion against the published topic list", () => {
    const stats = completionStats("python", ["introduction-to-python", "variables"], ["python:variables", "python:missing", "java:variables"]);
    assert.deepEqual(stats, { done: 1, total: 2, percent: 50 });
  });

  it("ignores invalid stored data and toggles bookmarks", () => {
    assert.deepEqual(parseCompleted("{"), []);
    assert.deepEqual(parseBookmarks('[{"id":1}]'), []);
    assert.deepEqual(parseNotes("null"), []);
    assert.equal(parseLastVisited("not-json"), null);
    const saved = toggleBookmark([], {
      id: "topic:python:introduction-to-python",
      type: "topic",
      title: "Introduction to Python",
      href: "/learn/python/introduction-to-python",
      subjectSlug: "python",
      topicSlug: "introduction-to-python",
      savedAt: "2026-12-16T00:00:00.000Z",
    });
    assert.equal(saved.length, 1);
    assert.equal(toggleBookmark(saved, saved[0]).length, 0);
    assert.deepEqual(toggleMembership(["a"], "a"), []);
  });

  it("keeps the latest visit first", () => {
    const recent = rememberVisit(
      [
        {
          subjectSlug: "python",
          topicSlug: "variables",
          title: "Variables",
          href: "/learn/python/variables",
          visitedAt: "2026-12-16T00:00:00.000Z",
        },
      ],
      {
        subjectSlug: "python",
        topicSlug: "variables",
        title: "Variables",
        href: "/learn/python/variables",
        visitedAt: "2026-12-16T01:00:00.000Z",
      },
    );
    assert.equal(recent.length, 1);
    assert.equal(recent[0]?.visitedAt, "2026-12-16T01:00:00.000Z");
  });
});
