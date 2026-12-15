import mongoose, { Schema } from "mongoose"
import { IReport } from "../types/models.types"
import { string } from "zod"

const ReportSchema = new Schema<IReport>(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    type: {
      type: String,
      enum: ["post", "comment", "account", "blog"],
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
    account: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    blog: {
       type: Schema.Types.ObjectId,
       ref: "Blog", 
       default: undefined,
    },
    reason: {
      type: String,
      required: true,
      maxlength: [500, "Reason must be at most 500 characters"],
    },
    status: {
      type: String,
      enum: ["pending", "reviewing", "resolved", "dismissed"],
      default: "pending",
    },
    adminMsg: {
       type: String, 
       required: false,
       maxlength: [500, "Status message must be at most 500 characters"]
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
  },
  { timestamps: true }
)

// ─── ensure user can't report same thing twice ─────────────────────────────────
ReportSchema.index({ reporter: 1, post: 1 }, { unique: true, partialFilterExpression: {post: {$exists: true, $ne: null}, status: "pending"} })
ReportSchema.index({ reporter: 1, comment: 1 }, { unique: true, partialFilterExpression: {comment: {$exists: true, $ne: null}, status: "pending"} })
ReportSchema.index({ reporter: 1, account: 1 }, { unique: true, partialFilterExpression: {account: {$exists: true, $ne: null}, status: "pending" } })
ReportSchema.index({ reporter: 1, blog: 1 }, {unique: true, partialFilterExpression: {blog: {$exists: true, $ne: null}, status: "pending"} })

// ─── fetch all reports by status ──────────────────────────────────────────────
ReportSchema.index({ status: 1, createdAt: -1 })

const Report = mongoose.model<IReport>("Report", ReportSchema)

export default Report