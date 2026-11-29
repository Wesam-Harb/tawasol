import mongoose, { Schema, Document } from "mongoose";

export interface IPost extends Document {
  user: mongoose.Types.ObjectId;
  content: string;
  image: string;
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: { type: String, required: true },
    image: { type: String, default: "" },
    hashtags: { type: [String], default: [], index: true },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

postSchema.index({ content: "text", hashtags: "text" });

// Compound index for engagement queries
postSchema.index({ createdAt: -1, likesCount: -1 });

postSchema.index({ createdAt: -1 });
const Post = mongoose.model<IPost>("Post", postSchema);
export default Post;
