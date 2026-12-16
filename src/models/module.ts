import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ModuleSchema = new Schema(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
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

ModuleSchema.index({ subjectId: 1, slug: 1 }, { unique: true });
ModuleSchema.index({ subjectId: 1, status: 1, order: 1 });

export type ModuleDocument = InferSchemaType<typeof ModuleSchema>;

export const ModuleModel: Model<ModuleDocument> =
  (models.Module as Model<ModuleDocument> | undefined) ??
  model<ModuleDocument>("Module", ModuleSchema);
