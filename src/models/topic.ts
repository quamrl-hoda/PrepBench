import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const TopicSchema = new Schema(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    estimatedMinutes: { type: Number, required: true, min: 1 },
    learningObjectives: { type: [String], default: [] },
    order: { type: Number, required: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      required: true,
    },
  },
  { timestamps: true },
);

TopicSchema.index({ subjectId: 1, slug: 1 }, { unique: true });
TopicSchema.index({ moduleId: 1, status: 1, order: 1 });
TopicSchema.index({ subjectId: 1, status: 1, order: 1 });

export type TopicDocument = InferSchemaType<typeof TopicSchema>;

export const TopicModel: Model<TopicDocument> =
  (models.Topic as Model<TopicDocument> | undefined) ??
  model<TopicDocument>("Topic", TopicSchema);
