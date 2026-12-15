import mongoose, { Schema } from "mongoose"
import { INotification } from "../types/models.types"

//the documents created from this schema will be of the type INotification
const NotificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    type: {
      type: String,
      enum: ["comment", "follow", "tag:post","tag:comment", "like:post", "like:comment", "reply", "delete:comment", "delete:post", "report:reviewed", "role:updated", "permissions:updated", "archive:blog", "delete:blog"],
      required: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: undefined,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: undefined,
    },
    blog: {
       type: String,
       required: false,
       default: undefined,
    },
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      default: undefined,
    },
    reason: {
      type: String,                    //for cases like delete post, delete comment, archive blog etc. 
      required: false,
      default: "undefined",
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

// ─── Indexes ──────────────────────────────────────────────────────────────────
NotificationSchema.index({ recipient: 1, createdAt: -1 })   //get all notifications for this user, newest first
NotificationSchema.index({ recipient: 1, read: 1 })   //get all unread notifications for this user"

const Notification = mongoose.model<INotification>("Notification", NotificationSchema)

export default Notification