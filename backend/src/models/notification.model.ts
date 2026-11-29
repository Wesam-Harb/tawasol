import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  from: mongoose.Types.ObjectId;
  to: mongoose.Types.ObjectId;
  type: "like" | "comment" | "follow";
  post?: mongoose.Types.ObjectId;
  comment?: mongoose.Types.ObjectId;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    from: { type: Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["like", "comment", "follow"],
      required: true,
    },
    comment: {
      type: String,
      required: function (this: INotification) {
        return this.type === "comment";
      },
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: function (this: INotification) {
        return this.type === "like" || this.type === "comment";
      },
    },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ to: 1, read: 1 });

const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema,
);
export default Notification;
