import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const submissionSchema = new Schema(
  {
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
    exerciseSlug: { type: String, required: true },
    language: { type: String, required: true },
    sourceCode: { type: String, required: true, maxlength: 64000 },
    executionStatus: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    executionTime: { type: Number },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

submissionSchema.index({ exerciseSlug: 1, createdAt: -1 });

export type SubmissionDocument = InferSchemaType<typeof submissionSchema>;

export const SubmissionModel: Model<SubmissionDocument> =
  (models.Submission as Model<SubmissionDocument> | undefined) ??
  model<SubmissionDocument>("Submission", submissionSchema);
