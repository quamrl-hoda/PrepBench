import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const interviewRoleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    subjectIds: { type: [Schema.Types.ObjectId], ref: "Subject", default: [] },
    subjectSlugs: { type: [String], default: [] },
    questionSlugs: { type: [String], default: [] },
    exerciseSlugs: { type: [String], default: [] },
    preparationTopics: { type: [String], default: [] },
    roadmap: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

export type InterviewRoleDocument = InferSchemaType<typeof interviewRoleSchema>;

export const InterviewRoleModel: Model<InterviewRoleDocument> =
  (models.InterviewRole as Model<InterviewRoleDocument> | undefined) ??
  model<InterviewRoleDocument>("InterviewRole", interviewRoleSchema);
