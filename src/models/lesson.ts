import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const textSection = { heading: { type: String, required: true }, body: { type: String, required: true } };

const LessonSchema = new Schema(
  {
    topicId: { type: Schema.Types.ObjectId, ref: "Topic", required: true, unique: true },
    introduction: { type: String, required: true },
    theorySections: { type: [new Schema(textSection, { _id: false })], default: [] },
    codeExamples: {
      type: [
        new Schema(
          {
            title: { type: String, required: true },
            language: { type: String, required: true },
            code: { type: String, required: true },
            explanation: { type: String, required: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    realWorldExamples: {
      type: [
        new Schema(
          {
            title: { type: String, required: true },
            body: { type: String, required: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    keyTakeaways: { type: [String], default: [] },
  },
  { timestamps: true },
);

export type LessonDocument = InferSchemaType<typeof LessonSchema>;

export const LessonModel: Model<LessonDocument> =
  (models.Lesson as Model<LessonDocument> | undefined) ??
  model<LessonDocument>("Lesson", LessonSchema);
