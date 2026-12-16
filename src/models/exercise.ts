import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const exampleSchema = new Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false },
);

const exerciseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, maxlength: 8000 },
    category: { type: String, required: true, trim: true },
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject" },
    moduleId: { type: Schema.Types.ObjectId, ref: "Module" },
    topicId: { type: Schema.Types.ObjectId, ref: "Topic" },
    subjectSlug: { type: String, required: true, trim: true },
    moduleSlug: { type: String, required: true, trim: true },
    topicSlug: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    inputFormat: { type: String, required: true },
    outputFormat: { type: String, required: true },
    constraints: { type: [String], default: [] },
    starterCode: { type: Schema.Types.Mixed, default: {} },
    examples: { type: [exampleSchema], default: [] },
    hints: { type: [String], default: [] },
    expectedComplexity: { type: String },
    timeLimitMs: { type: Number, required: true, min: 200, max: 10000 },
    memoryLimitKb: { type: Number, required: true, min: 32000, max: 256000 },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

exerciseSchema.index({ subjectSlug: 1, difficulty: 1, status: 1 });
exerciseSchema.index({ category: 1, status: 1 });

export type ExerciseDocument = InferSchemaType<typeof exerciseSchema>;

export const ExerciseModel: Model<ExerciseDocument> =
  (models.Exercise as Model<ExerciseDocument> | undefined) ?? model<ExerciseDocument>("Exercise", exerciseSchema);
