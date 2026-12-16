import assert from "node:assert/strict";
import { after, describe, it } from "node:test";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

describe("MongoDB curriculum seed", () => {
  let memory: MongoMemoryServer | undefined;

  after(async () => {
    await mongoose.disconnect();
    if (memory) await memory.stop();
  });

  it("seeds categories, subjects, and syllabi without duplicating a second run", { timeout: 180_000 }, async () => {
    memory = await MongoMemoryServer.create();
    process.env.MONGODB_URI = memory.getUri();

    const { seedCurriculum } = await import("../scripts/lib/seed-snapshot");
    const { CategoryModel } = await import("../src/models/category");
    const { SubjectModel } = await import("../src/models/subject");
    const { ModuleModel } = await import("../src/models/module");
    const { TopicModel } = await import("../src/models/topic");
    const { LessonModel } = await import("../src/models/lesson");
    const { readSubjects, readTopic } = await import("../src/services/curriculum");

    await seedCurriculum({
      categories: true,
      subjectRecords: true,
      syllabusSlugs: ["python", "java", "sql", "dsa"],
    });

    const firstSubjects = await SubjectModel.countDocuments();
    const firstTopics = await TopicModel.countDocuments({ });
    assert.ok(firstSubjects >= 50);
    assert.equal(await CategoryModel.countDocuments(), 9);
    assert.ok((await ModuleModel.countDocuments({ })) > 0);
    assert.ok(firstTopics > 0);
    assert.equal(await LessonModel.countDocuments(), firstTopics);

    const python = await SubjectModel.findOne({ slug: "python" }).lean();
    assert.ok(python);
    const pythonModules = await ModuleModel.countDocuments({ subjectId: python._id });
    assert.ok(pythonModules >= 10);
    const fundamentals = await ModuleModel.findOne({ subjectId: python._id, slug: "python-fundamentals" }).lean();
    assert.ok(fundamentals);
    const opening = await TopicModel.find({ moduleId: fundamentals._id }).sort({ order: 1 }).lean();
    assert.equal(opening[0]?.slug, "introduction-to-python");
    assert.equal(String(opening[0]?.subjectId), String(python._id));

    await SubjectModel.create({
      title: "Hidden draft",
      slug: "hidden-draft",
      description: "Should not appear in public results.",
      categoryId: python.categoryId,
      difficulty: "beginner",
      estimatedDuration: "1 hour",
      prerequisites: [],
      skills: ["None"],
      learningObjectives: ["Stay hidden"],
      thumbnail: "",
      tags: ["draft"],
      status: "draft",
      order: 99,
    });

    await seedCurriculum({
      categories: true,
      subjectRecords: true,
      syllabusSlugs: ["python", "java", "sql", "dsa"],
    });
    assert.equal(await SubjectModel.countDocuments({ slug: "python" }), 1);
    assert.equal(await TopicModel.countDocuments(), firstTopics);

    const listed = await readSubjects({ sort: "title", page: 1, limit: 48, q: "Hidden draft" });
    assert.equal(listed.source, "database");
    assert.equal(listed.data.some((subject) => subject.slug === "hidden-draft"), false);

    const topic = await readTopic("introduction-to-python", "python");
    assert.ok(topic.data && !("error" in topic.data));
    if (topic.data && !("error" in topic.data)) {
      assert.equal(topic.data.lesson?.keyTakeaways.length, 3);
    }
  });
});
