import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const testCaseSchema = new Schema(
  {
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
    exerciseSlug: { type: String, required: true, trim: true },
    input: { type: String, default: "" },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, required: true },
    order: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
  },
  { timestamps: true },
);

testCaseSchema.index({ exerciseSlug: 1, order: 1 }, { unique: true });

export type TestCaseDocument = InferSchemaType<typeof testCaseSchema>;

export const TestCaseModel: Model<TestCaseDocument> =
  (models.TestCase as Model<TestCaseDocument> | undefined) ?? model<TestCaseDocument>("TestCase", testCaseSchema);
