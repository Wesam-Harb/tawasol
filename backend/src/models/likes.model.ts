import mongoose, { Schema, Document } from "mongoose";

export interface ILike extends Document {
  user: mongoose.Types.ObjectId;
  post: mongoose.Types.ObjectId;
}

const likeSchema = new Schema<ILike>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: true },
);

// Prevent a user from liking the same post twice
likeSchema.index({ user: 1, post: 1 }, { unique: true });
// Index to quickly count or find all likes for a post
likeSchema.index({ post: 1 });

const Like = mongoose.model<ILike>("Like", likeSchema);
export default Like;
