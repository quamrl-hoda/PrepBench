import { getInterviewSnapshot } from "../../src/data/interview";
import { connectToDatabase } from "../../src/lib/db/mongoose";
import { InterviewCategoryModel } from "../../src/models/interview-category";
import { InterviewQuestionModel } from "../../src/models/interview-question";
import { InterviewRoleModel } from "../../src/models/interview-role";
import { SubjectModel } from "../../src/models/subject";
import { TopicModel } from "../../src/models/topic";

export async function seedInterview(): Promise<void> {
  const snapshot = getInterviewSnapshot();
  await connectToDatabase();
  for (const category of snapshot.categories) {
    await InterviewCategoryModel.findOneAndUpdate({ slug: category.slug }, { $set: category }, { upsert: true });
  }
  const subjects = await SubjectModel.find().lean();
  const subjectId = new Map(subjects.map((item) => [item.slug, item._id]));
  const topics = await TopicModel.find().lean();

  for (const question of snapshot.questions) {
    const subject = question.subjectSlug === "hr" ? undefined : subjectId.get(question.subjectSlug);
    const topic = subject && question.topicSlug
      ? topics.find((row) => String(row.subjectId) === String(subject) && row.slug === question.topicSlug)
      : undefined;
    await InterviewQuestionModel.findOneAndUpdate(
      { slug: question.slug },
      { $set: { ...question, subjectId: subject, topicId: topic?._id, moduleId: topic?.moduleId } },
      { upsert: true },
    );
  }

  for (const role of snapshot.roles) {
    await InterviewRoleModel.findOneAndUpdate(
      { slug: role.slug },
      { $set: { ...role, subjectIds: role.subjectSlugs.map((slug) => subjectId.get(slug)).filter(Boolean) } },
      { upsert: true },
    );
  }
}
