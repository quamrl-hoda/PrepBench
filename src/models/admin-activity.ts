import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const adminActivitySchema = new Schema(
  {
    adminId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    contentType: { type: String, required: true },
    contentId: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

adminActivitySchema.index({ createdAt: -1 });

export type AdminActivityDocument = InferSchemaType<typeof adminActivitySchema>;

export const AdminActivityModel: Model<AdminActivityDocument> =
  (models.AdminActivity as Model<AdminActivityDocument> | undefined) ??
  model<AdminActivityDocument>("AdminActivity", adminActivitySchema);
