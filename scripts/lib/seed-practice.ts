import { getPracticeSnapshot } from "../../src/data/practice";
import { connectToDatabase } from "../../src/lib/db/mongoose";
import { ExerciseModel } from "../../src/models/exercise";
import { ModuleModel } from "../../src/models/module";
import { QuestionModel } from "../../src/models/question";
import { QuizModel } from "../../src/models/quiz";
import { SubjectModel } from "../../src/models/subject";
import { TestCaseModel } from "../../src/models/test-case";
import { TopicModel } from "../../src/models/topic";

export async function seedPractice(): Promise<void> {
  const snapshot = getPracticeSnapshot();
  await connectToDatabase();
  const subjects = await SubjectModel.find().lean();
  const subjectId = new Map(subjects.map((item) => [item.slug, item._id]));
  const modules = await ModuleModel.find().lean();
  const moduleId = new Map(modules.map((item) => [`${String(item.subjectId)}:${item.slug}`, item._id]));
  const topics = await TopicModel.find().lean();
  const topicId = new Map(topics.map((item) => [`${String(item.subjectId)}:${item.slug}`, item._id]));

  for (const exercise of snapshot.exercises) {
    const subject = subjectId.get(exercise.subjectSlug);
    const moduleRef = subject ? moduleId.get(`${String(subject)}:${exercise.moduleSlug}`) : undefined;
    const topic = subject ? topicId.get(`${String(subject)}:${exercise.topicSlug}`) : undefined;
    await ExerciseModel.findOneAndUpdate(
      { slug: exercise.slug },
      {
        $set: {
          ...exercise,
          subjectId: subject,
          moduleId: moduleRef,
          topicId: topic,
        },
      },
      { upsert: true },
    );
  }

  const exerciseDocs = await ExerciseModel.find().lean();
  const exerciseId = new Map(exerciseDocs.map((item) => [item.slug, item._id]));
  for (const testCase of snapshot.testCases) {
    await TestCaseModel.findOneAndUpdate(
      { exerciseSlug: testCase.exerciseSlug, order: testCase.order },
      {
        $set: {
          exerciseId: exerciseId.get(testCase.exerciseSlug),
          exerciseSlug: testCase.exerciseSlug,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          isHidden: testCase.isHidden,
          order: testCase.order,
          status: testCase.enabled ? "enabled" : "disabled",
        },
      },
      { upsert: true },
    );
  }

  for (const question of snapshot.questions) {
    const subject = subjectId.get(question.subjectSlug);
    await QuestionModel.findOneAndUpdate(
      { slug: question.slug },
      {
        $set: {
          ...question,
          subjectId: subject,
          moduleId: subject ? moduleId.get(`${String(subject)}:${question.moduleSlug}`) : undefined,
          topicId: subject ? topicId.get(`${String(subject)}:${question.topicSlug}`) : undefined,
        },
      },
      { upsert: true },
    );
  }

  const questionDocs = await QuestionModel.find().lean();
  const questionId = new Map(questionDocs.map((item) => [item.slug, item._id]));
  for (const quiz of snapshot.quizzes) {
    const totalMarks = snapshot.questions
      .filter((item) => quiz.questionSlugs.includes(item.slug))
      .reduce((total, item) => total + item.marks, 0);
    await QuizModel.findOneAndUpdate(
      { slug: quiz.slug },
      {
        $set: {
          ...quiz,
          subjectId: subjectId.get(quiz.subjectSlug),
          questionIds: quiz.questionSlugs.map((slug) => questionId.get(slug)).filter(Boolean),
          totalMarks,
          durationMinutes: quiz.durationMinutes ?? undefined,
        },
      },
      { upsert: true },
    );
  }
}
