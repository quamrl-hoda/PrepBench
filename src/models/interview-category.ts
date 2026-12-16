import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const interviewCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    href: { type: String, required: true },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

export type InterviewCategoryDocument = InferSchemaType<typeof interviewCategorySchema>;

export const InterviewCategoryModel: Model<InterviewCategoryDocument> =
  (models.InterviewCategory as Model<InterviewCategoryDocument> | undefined) ??
  model<InterviewCategoryDocument>("InterviewCategory", interviewCategorySchema);
