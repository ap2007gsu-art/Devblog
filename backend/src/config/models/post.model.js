import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true },
    content: { type: String, default: "" },
    excerpt: { type: String, default: "", maxlength: 300 },
    tags: { type: [String], default: [], index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    publishedAt: Date,
  },
  { timestamps: true }
);

postSchema.index({ title: "text", content: "text" });

export default mongoose.model("Post", postSchema);