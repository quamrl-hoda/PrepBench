import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, required: true, trim: true },
    thumbnail: { type: String, default: "" },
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

CategorySchema.index({ status: 1, order: 1 });

export type CategoryDocument = InferSchemaType<typeof CategorySchema>;

export const CategoryModel: Model<CategoryDocument> =
  (models.Category as Model<CategoryDocument> | undefined) ??
  model<CategoryDocument>("Category", CategorySchema);
