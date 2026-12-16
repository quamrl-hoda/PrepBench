import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const adminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    csrf: { type: String, required: true },
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true,
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

export type AdminSessionDocument = InferSchemaType<typeof adminSessionSchema>;

export const AdminSessionModel: Model<AdminSessionDocument> =
  (models.AdminSession as Model<AdminSessionDocument> | undefined) ??
  model<AdminSessionDocument>("AdminSession", adminSessionSchema);
