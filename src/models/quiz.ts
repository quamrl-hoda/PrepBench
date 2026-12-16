import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const quizSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, maxlength: 2000 },
    kind: {
      type: String,
      enum: ["topic", "module", "subject", "beginner", "intermediate", "advanced"],
      required: true,
    },
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject" },
    subjectSlug: { type: String, required: true, trim: true },
    topicIds: { type: [Schema.Types.ObjectId], ref: "Topic", default: [] },
    topicSlugs: { type: [String], default: [] },
    questionIds: { type: [Schema.Types.ObjectId], ref: "Question", default: [] },
    questionSlugs: { type: [String], required: true },
    durationMinutes: { type: Number, min: 1, max: 180 },
    totalMarks: { type: Number, required: true, min: 1 },
    passingMarks: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

quizSchema.index({ subjectSlug: 1, kind: 1, status: 1 });

export type QuizDocument = InferSchemaType<typeof quizSchema>;

export const QuizModel: Model<QuizDocument> =
  (models.Quiz as Model<QuizDocument> | undefined) ?? model<QuizDocument>("Quiz", quizSchema);
