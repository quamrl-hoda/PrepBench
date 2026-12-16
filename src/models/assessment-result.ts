import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const topicPerformanceSchema = new Schema(
  {
    topicSlug: { type: String, required: true },
    topicTitle: { type: String, required: true },
    correct: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false },
);

const assessmentResultSchema = new Schema(
  {
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz" },
    quizSlug: { type: String, required: true },
    score: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    timeTakenSeconds: { type: Number },
    topicPerformance: { type: [topicPerformanceSchema], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

assessmentResultSchema.index({ quizSlug: 1, createdAt: -1 });

export type AssessmentResultDocument = InferSchemaType<typeof assessmentResultSchema>;

export const AssessmentResultModel: Model<AssessmentResultDocument> =
  (models.AssessmentResult as Model<AssessmentResultDocument> | undefined) ??
  model<AssessmentResultDocument>("AssessmentResult", assessmentResultSchema);
