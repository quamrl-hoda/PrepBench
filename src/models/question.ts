import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const optionSchema = new Schema(
  { id: { type: String, required: true }, text: { type: String, required: true } },
  { _id: false },
);

const noteSchema = new Schema(
  { optionId: { type: String, required: true }, reason: { type: String, required: true } },
  { _id: false },
);

const questionSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    questionText: { type: String, required: true, maxlength: 4000 },
    questionType: {
      type: String,
      enum: [
        "single",
        "multiple",
        "true_false",
        "fill_blank",
        "predict_output",
        "find_error",
        "identify_code",
        "concept",
        "scenario",
      ],
      required: true,
    },
    options: { type: [optionSchema], default: [] },
    answerKey: { type: [String], required: true },
    explanation: { type: String, required: true, maxlength: 4000 },
    distractorNotes: { type: [noteSchema], default: [] },
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject" },
    moduleId: { type: Schema.Types.ObjectId, ref: "Module" },
    topicId: { type: Schema.Types.ObjectId, ref: "Topic" },
    subjectSlug: { type: String, required: true, trim: true },
    moduleSlug: { type: String, required: true, trim: true },
    topicSlug: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ["beginner", "easy", "medium", "hard", "advanced"], required: true },
    marks: { type: Number, required: true, min: 1, max: 10 },
    negativeMarks: { type: Number, default: 0, min: 0, max: 5 },
    tags: { type: [String], default: [] },
    code: { type: String },
    codeLanguage: { type: String },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true },
);

questionSchema.index({ subjectSlug: 1, topicSlug: 1, difficulty: 1, status: 1 });
questionSchema.index({ tags: 1, status: 1 });

export type QuestionDocument = InferSchemaType<typeof questionSchema>;

export const QuestionModel: Model<QuestionDocument> =
  (models.Question as Model<QuestionDocument> | undefined) ?? model<QuestionDocument>("Question", questionSchema);
