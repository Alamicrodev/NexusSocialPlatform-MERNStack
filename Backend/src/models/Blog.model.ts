import mongoose, { Schema } from "mongoose"
import { IBlog, IMedia } from "../types/models.types"
import MediaSchema from "./shared/Media.schema"

const BlogSchema = new Schema<IBlog>(
  {
    title: {                   
      type: String,
      required: true,
      maxlength: [200, "Title must be at most 200 characters"],
    },
    slug: {                  //URL friendly version of title
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    content: {                  //richText or markDown
      type: String,
      required: true,
    },
    excerpt: {                  //short description
      type: String,
      required: true,
      maxlength: [500, "Excerpt must be at most 500 characters"],
    },
    coverImage: {               
      type: MediaSchema,       //{url, publicId, type}
      default: undefined,
    },
    author: {                    
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tags: {                         
      type: [String],
      default: [],
    },
    status: {                     
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    readTime: { type: Number, default: 1 },
    archivedBy: { type: Schema.Types.ObjectId, ref: "User" },
    archiveReason: { type: String },
    publishedAt: {
      type: Date,
      default: undefined,
    },
  },
  { timestamps: true }
)

// ─── auto generate slug from title ────────────────────────────────────────────
BlogSchema.pre("save", function(next) {
  if (this.isModified("title")) {     //if title was changed or modified
    this.slug = this.title
      .toLowerCase()                 
      .replace(/[^a-z0-9]+/g, "-")  // replace non alphanumeric with dash
      .replace(/^-+|-+$/g, "")       // remove leading/trailing dashes
  }
  next()                          //now save
})

// ─── set publishedAt when status changes to published ─────────────────────────
BlogSchema.pre("save", function(next) {
  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date()   //gives current date

     const text = this.content.replace(/<[^>]*>/g, " ")   // strip HTML tags
     const words = text.split(/\s+/).filter(Boolean).length
     this.readTime = Math.max(1, Math.ceil(words / 200))  // ~200 wpm

  }

  next()
})

// ─── indexes ──────────────────────────────────────────────────────────────────
// fetch published blogs sorted by newest
BlogSchema.index({ status: 1, publishedAt: -1 })
// fetch blogs by author
BlogSchema.index({ author: 1, status: 1 })
// fetch blogs by tag
BlogSchema.index({ tags: 1, status: 1 })
// slug lookup
BlogSchema.index({ slug: 1 })

const Blog = mongoose.model<IBlog>("Blog", BlogSchema)

export default Blog