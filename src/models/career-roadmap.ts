import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const resourceSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ["lesson", "subject", "exercise", "quiz", "interview", "interview-role"],
      required: true,
    },
    slug: { type: String, required: true },
    subjectSlug: { type: String },
    label: { type: String, required: true },
  },
  { _id: false },
);

const checklistSchema = new Schema(
  { id: { type: String, required: true }, label: { type: String, required: true } },
  { _id: false },
);

export const roadmapStageSchema = new Schema(
  {
    slug: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    description: { type: String, required: true },
    objectives: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    topics: { type: [String], default: [] },
    estimatedHours: { type: Number, required: true, min: 1 },
    prerequisites: { type: [String], default: [] },
    resources: { type: [resourceSchema], default: [] },
    projectSlugs: { type: [String], default: [] },
    tasks: { type: [String], default: [] },
    checklist: { type: [checklistSchema], default: [] },
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    slug: { type: String, required: true },
    name: { type: String, required: true },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    description: { type: String, required: true },
    problem: { type: String, required: true },
    objectives: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    prerequisites: { type: [String], default: [] },
    features: { type: [String], default: [] },
    outcome: { type: String, required: true },
    steps: { type: [String], default: [] },
    extensions: { type: [String], default: [] },
  },
  { _id: false },
);

const careerRoadmapSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    categorySlug: { type: String, required: true },
    overview: { type: String, required: true },
    responsibilities: { type: [String], default: [] },
    targetAudience: { type: String, required: true },
    prerequisites: { type: [String], default: [] },
    tools: { type: [String], default: [] },
    estimatedHours: { type: Number, required: true },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    beginnerFriendly: { type: Boolean, default: false },
    skills: { type: [String], default: [] },
    stages: { type: [roadmapStageSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    portfolio: { type: [String], default: [] },
    readiness: { type: [String], default: [] },
    nextSteps: { type: [String], default: [] },
    addedOrder: { type: Number, required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

careerRoadmapSchema.index({ categorySlug: 1, status: 1 });
careerRoadmapSchema.index({ difficulty: 1, status: 1 });
careerRoadmapSchema.index({ skills: 1, status: 1 });

export type CareerRoadmapDocument = InferSchemaType<typeof careerRoadmapSchema>;

export const CareerRoadmapModel: Model<CareerRoadmapDocument> =
  (models.CareerRoadmap as Model<CareerRoadmapDocument> | undefined) ??
  model<CareerRoadmapDocument>("CareerRoadmap", careerRoadmapSchema);
