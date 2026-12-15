import mongoose, { Schema } from "mongoose"
import { IFollow } from "../types/models.types"

// Follow is the name of the relationship between a follower and a following
// Ideally for any many-to-many relationships, its ideal to have a different schema. 
// For better querying and pagination, we build this schema.



const FollowSchema = new Schema<IFollow>(
  {
    follower: {                          
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    following: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
)

// ─── ensure a user can only follow another user once ──────────────────────────
FollowSchema.index({ follower: 1, following: 1 }, { unique: true })

// ─── fetch all followers of a user ────────────────────────────────────────────
FollowSchema.index({ following: 1 })

// ─── fetch all users a user is following ──────────────────────────────────────
FollowSchema.index({ follower: 1 })

const Follow = mongoose.model<IFollow>("Follow", FollowSchema)

export default Follow