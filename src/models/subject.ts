import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const SubjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    estimatedDuration: { type: String, required: true, trim: true },
    prerequisites: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    learningObjectives: { type: [String], default: [] },
    thumbnail: { type: String, default: "" },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      required: true,
    },
    order: { type: Number, required: true },
  },
  { timestamps: true },
);

SubjectSchema.index({ categoryId: 1, status: 1, order: 1 });
SubjectSchema.index({ status: 1, difficulty: 1, title: 1 });
SubjectSchema.index({ status: 1, title: 1 });

export type SubjectDocument = InferSchemaType<typeof SubjectSchema>;

export const SubjectModel: Model<SubjectDocument> =
  (models.Subject as Model<SubjectDocument> | undefined) ??
  model<SubjectDocument>("Subject", SubjectSchema);
