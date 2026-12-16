import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { ADMIN_ROLES } from "@/lib/admin/permissions";

const adminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ADMIN_ROLES, required: true },
    categorySlugs: { type: [String], default: [] },
    disabled: { type: Boolean, default: false },
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type AdminUserDocument = InferSchemaType<typeof adminUserSchema>;

export const AdminUserModel: Model<AdminUserDocument> =
  (models.AdminUser as Model<AdminUserDocument> | undefined) ??
  model<AdminUserDocument>("AdminUser", adminUserSchema);
