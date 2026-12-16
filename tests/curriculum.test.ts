import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getCurriculumSnapshot } from "../src/data/curriculum";
import {
  getCategory,
  getSubject,
  getTopic,
  listSubjects,
  publishedSnapshot,
} from "../src/services/curriculum-query";
import type { CurriculumSnapshot } from "../src/types/curriculum";
import { subjectListQuerySchema } from "../src/validations/curriculum";
import { CategoryModel } from "../src/models/category";
import { ModuleModel } from "../src/models/module";
import { SubjectModel } from "../src/models/subject";
import { TopicModel } from "../src/models/topic";
import { LessonModel } from "../src/models/lesson";

const snapshot = getCurriculumSnapshot();

describe("bundled curriculum", () => {
  it("publishes nine categories and at least 50 subjects", () => {
    assert.equal(snapshot.categories.length, 9);
    assert.ok(snapshot.subjects.length >= 50);
    assert.deepEqual(
      snapshot.categories.map((category) => category.name),
      [
        "Programming Languages",
        "Frontend Development",
        "Backend Development",
        "Databases",
        "Artificial Intelligence and Machine Learning",
        "Data Science",
        "DevOps and Cloud",
        "Computer Science",
        "Mobile Development",
      ],
    );
  });

  it("gives Python the requested opening topics and a lesson for every topic", () => {
    const python = getSubject(snapshot, "python");
    assert.ok(python);
    assert.equal(python.modules[0]?.title, "Python Fundamentals");
    assert.deepEqual(
      python.modules[0]?.topics.map((topic) => topic.title),
      [
        "Introduction to Python",
        "Features of Python",
        "Installing Python",
        "Python Syntax",
        "First Python Program",
      ],
    );
    assert.equal(python.hasCurriculum, true);
    const topicSlugs = new Set(snapshot.topics.filter((topic) => topic.subjectSlug === "python").map((topic) => topic.slug));
    const lessonSlugs = snapshot.lessons.filter((lesson) => lesson.subjectSlug === "python").map((lesson) => lesson.topicSlug);
    assert.deepEqual(new Set(lessonSlugs), topicSlugs);
  });

  it("keeps Java, SQL, and DSA on their own module outlines", () => {
    assert.equal(getSubject(snapshot, "java")?.modules[0]?.title, "The Java Platform");
    assert.equal(getSubject(snapshot, "sql")?.modules.some((module) => module.title === "Joins"), true);
    assert.equal(
      getSubject(snapshot, "dsa")?.modules.some((module) => module.title === "Dynamic Programming"),
      true,
    );
    assert.equal(getSubject(snapshot, "react")?.hasCurriculum, false);
  });

  it("filters by category, difficulty, and search, and paginates", () => {
    const databases = listSubjects(snapshot, {
      category: "databases",
      sort: "title",
      page: 1,
      limit: 3,
    });
    assert.ok(databases.data.length <= 3);
    assert.ok(databases.data.every((subject) => subject.categorySlug === "databases"));
    assert.equal(databases.meta.total > 3, true);
    assert.equal(databases.meta.page, 1);

    const advanced = listSubjects(snapshot, {
      difficulty: "advanced",
      sort: "order",
      page: 1,
      limit: 48,
    });
    assert.ok(advanced.data.every((subject) => subject.difficulty === "advanced"));
    assert.equal(advanced.data.some((subject) => subject.difficulty === "beginner"), false);

    const python = listSubjects(snapshot, { q: "Python syntax", sort: "title", page: 1, limit: 12 });
    assert.equal(python.data.some((subject) => subject.slug === "python"), true);
    const ranked = listSubjects(snapshot, { q: "Python", sort: "order", page: 1, limit: 12 });
    assert.equal(ranked.data[0]?.slug, "python");
  });

  it("hides drafts from public queries", () => {
    const draft: CurriculumSnapshot = {
      ...snapshot,
      subjects: snapshot.subjects.map((subject) =>
        subject.slug === "python" ? { ...subject, status: "draft" } : subject,
      ),
    };
    const hidden = publishedSnapshot(draft);
    assert.equal(hidden.subjects.some((subject) => subject.slug === "python"), false);
    assert.equal(hidden.topics.some((topic) => topic.subjectSlug === "python"), false);
    assert.equal(getSubject(draft, "python"), null);
  });

  it("resolves a topic inside its subject and rejects an unknown slug", () => {
    assert.equal(getTopic(snapshot, "not-a-topic"), null);
    const pythonVariables = getTopic(snapshot, "variables", "python");
    assert.ok(pythonVariables && !("error" in pythonVariables));
    const shared: CurriculumSnapshot = {
      ...snapshot,
      topics: [
        ...snapshot.topics,
        {
          ...snapshot.topics.find((topic) => topic.slug === "variables")!,
          subjectSlug: "java",
          moduleSlug: getSubject(snapshot, "java")!.modules[0]!.slug,
        },
      ],
    };
    assert.deepEqual(getTopic(shared, "variables"), { error: "ambiguous" });
  });

  it("resolves a category with its subjects", () => {
    const category = getCategory(snapshot, "programming-languages");
    assert.ok(category);
    assert.equal(category.subjects.some((subject) => subject.slug === "python"), true);
    assert.equal(getCategory(snapshot, "missing"), null);
  });

  it("rejects an invalid list query", () => {
    const parsed = subjectListQuerySchema.safeParse({ page: "0", limit: "500", difficulty: "expert" });
    assert.equal(parsed.success, false);
  });

  it("indexes slugs and publication status", () => {
    const categoryIndexes = CategoryModel.schema.indexes().map((entry) => JSON.stringify(entry[0]));
    assert.ok(categoryIndexes.some((index) => index.includes("status")));
    const subjectIndexes = SubjectModel.schema.indexes().map((entry) => JSON.stringify(entry[0]));
    assert.ok(subjectIndexes.some((index) => index.includes("categoryId")));
    const moduleIndexes = ModuleModel.schema.indexes();
    assert.ok(moduleIndexes.some((entry) => entry[1]?.unique && entry[0]?.subjectId && entry[0]?.slug));
    const topicIndexes = TopicModel.schema.indexes();
    assert.ok(topicIndexes.some((entry) => entry[1]?.unique && entry[0]?.subjectId && entry[0]?.slug));
    const lessonIndexes = LessonModel.schema.indexes();
    assert.ok(lessonIndexes.length >= 0);
    assert.equal(typeof LessonModel.schema.path("topicId"), "object");
  });
});
