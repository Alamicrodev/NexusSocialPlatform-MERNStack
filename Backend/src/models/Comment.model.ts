import mongoose, { Schema } from "mongoose"
import { IComment, IMedia } from "../types/models.types"
import MediaSchema from "./shared/Media.schema"


const CommentSchema = new Schema<IComment>(
  {
    author: {
      type: Schema.Types.ObjectId,           //refers to some user schema object
      ref: "User",
      required: true,
    },
    post: {
      type: Schema.Types.ObjectId,          //refers to some post  object 
      ref: "Post",
      required: true,
    },
    text: {
      type: String,
      maxlength: [1000, "Comment must be at most 1000 characters"],
      default: "",
    },
    media: {
      type: MediaSchema,
      default: undefined,
    },
    taggedUsers: { type: [{type: Schema.Types.ObjectId, ref: "User"}], default: [] }, 
    likes: {type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: []},     //we might need to create separate likes model, if the app scales, and do migration. 
    likesCount: { type: Number, default: 0 },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: undefined,
    },
    replyToUser: {
    type: Schema.Types.ObjectId,  // just stores the userId for tagging
    ref: "User",
    default: undefined,
    },
    // replies: {type: [{ type: Schema.Types.ObjectId, ref: "Comment" }], default: []}    //essentially redundant bcoz we can get replies by checking all comments having parent id. 
    isEdited: {type: Boolean, default: false}
  },
  { timestamps: true }
)

// ─── Validation: comment must have either text or media ───────────────────────
CommentSchema.pre("save", function (next) {
  if (!this.text && !this.media) {
    throw new Error("Comment must have either text or media")    //throws validation error for error handler to deal with
  }
  next()
})

// ─── Validation: only users with permission can post media ────────────────────
// for now this does absolutely nothing and is useless? 
// comeback here probably to check for unlawful editing of comment and adding of media without permission? 
// CommentSchema.pre("save", function (next) {
//   if (this.media && !this.isNew) return next()      //this.isNew tells if the doc(comment) is new(being created for the first time). 
//   next()                                    
// })


// ─── Index for fetching comments on a post ────────────────────────────────────
CommentSchema.index({ post: 1, createdAt: -1 })   // fetch all comments on a post, ordered by latest to oldest.    
// ─── Index for fetching replies to a comment ──────────────────────────────────
CommentSchema.index({ parent: 1 })        // fetch all replies to a comment 

const Comment = mongoose.model<IComment>("Comment", CommentSchema)

export default Comment