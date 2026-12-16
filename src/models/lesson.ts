import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const textSection = {
  heading: { type: String, required: true },
  body: { type: String, required: true },
  level: { type: String, enum: ["beginner", "intermediate", "advanced"] },
};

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
            expectedOutput: { type: String },
            steps: { type: [String], default: undefined },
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
    commonMistakes: {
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
    bestPractices: { type: [String], default: [] },
    keyTakeaways: { type: [String], default: [] },
    revision: {
      type: new Schema(
        {
          definition: { type: String, required: true },
          concepts: { type: [String], default: [] },
          syntax: { type: String },
          summary: { type: String, required: true },
          points: { type: [String], default: [] },
        },
        { _id: false },
      ),
      default: undefined,
    },
    questions: {
      type: [
        new Schema(
          {
            prompt: { type: String, required: true },
            kind: { type: String, enum: ["conceptual", "interview"], required: true },
            answer: { type: String, required: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    depth: { type: String, enum: ["full", "concise"], default: "concise" },
  },
  { timestamps: true },
);

export type LessonDocument = InferSchemaType<typeof LessonSchema>;

export const LessonModel: Model<LessonDocument> =
  (models.Lesson as Model<LessonDocument> | undefined) ??
  model<LessonDocument>("Lesson", LessonSchema);
