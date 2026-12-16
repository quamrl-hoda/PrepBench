import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const codeExampleSchema = new Schema(
  {
    language: { type: String, required: true },
    code: { type: String, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false },
);

const interviewQuestionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    questionText: { type: String, required: true, maxlength: 4000 },
    answer: { type: String, required: true, maxlength: 8000 },
    explanation: { type: [String], default: [] },
    examples: { type: [String], default: [] },
    codeExamples: { type: [codeExampleSchema], default: [] },
    commonMistakes: { type: [String], default: [] },
    followUpQuestions: { type: [String], default: [] },
    tips: { type: [String], default: [] },
    difficulty: { type: String, enum: ["beginner", "easy", "medium", "hard", "advanced"], required: true },
    questionType: {
      type: String,
      enum: ["conceptual", "coding", "behavioral", "situational", "project", "scenario"],
      required: true,
    },
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject" },
    moduleId: { type: Schema.Types.ObjectId, ref: "Module" },
    topicId: { type: Schema.Types.ObjectId, ref: "Topic" },
    subjectSlug: { type: String, required: true, trim: true },
    topicSlug: { type: String, trim: true },
    topicTitle: { type: String, trim: true },
    roleSlugs: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    dsaArea: { type: String, trim: true },
    exerciseSlug: { type: String, trim: true },
    whyAsked: { type: String },
    answerStructure: { type: [String], default: [] },
    sampleAnswer: { type: String },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

interviewQuestionSchema.index({ subjectSlug: 1, difficulty: 1, status: 1 });
interviewQuestionSchema.index({ questionType: 1, status: 1 });
interviewQuestionSchema.index({ dsaArea: 1, status: 1 });

export type InterviewQuestionDocument = InferSchemaType<typeof interviewQuestionSchema>;

export const InterviewQuestionModel: Model<InterviewQuestionDocument> =
  (models.InterviewQuestion as Model<InterviewQuestionDocument> | undefined) ??
  model<InterviewQuestionDocument>("InterviewQuestion", interviewQuestionSchema);
