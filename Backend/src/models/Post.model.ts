import mongoose, { Schema } from "mongoose"
import { IMedia, IPost } from "../types/models.types"
import MediaSchema from "./shared/Media.schema"



//PostSchema will create documents of type IPost 
const PostSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Cannot create a note without a User."],
    },
    text: {
      type: String,
      maxlength: [2000, "Post text must be at most 2000 characters"],
      default: "",
    },
    media: {
      type: [MediaSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    taggedUsers: {type: [{type: Schema.Types.ObjectId, ref: "User"}], default: [] },  //incase the prop is another schema but plural.
    location: {
      name: { type: String },
      lat: { type: Number },
      lng: { type: Number },
    },
    // comments: {type: [{ type: Schema.Types.ObjectId, ref: "Comment" }], default: []},   //this is redundant, coz we will get comments from comment model: const comments = await Comment.find({ post: postId, parent: undefined }) (only gets the top level comments, we will get replies other way)
    likes: {type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: []},          //we will be able to get these users' username/profilePicture through mongoose populate: const post = await Post.findById(id).populate("likes", "username profilePicture");   //we might need to create separate likes model, if the app scales, and do migration.
    likesCount: {type: Number, default: 0},
    commentsCount: {type: Number, default: 0},
   },
  { timestamps: true }        //createdAt, updatedAt are added auto
)

// ─── Validation: post must have either text or media ──────────────────────────
PostSchema.pre("save", function (next) {
  if (!this.text && this.media.length === 0) {
    throw new Error("Post must have either text or media")   //throws validation error for error handler to deal with.
  }
  next()
})

// ─── Index for feed queries ───────────────────────────────────────────────────
PostSchema.index({ author: 1, createdAt: -1 })  // fetch all posts by a specific user, sorted newest first (used in profile page)
PostSchema.index({ tags: 1 })   //  fetch all posts with a specific tag (used in tag search/explore page)

const Post = mongoose.model<IPost>("Post", PostSchema)

export default Post