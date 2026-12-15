import mongoose, { Schema } from "mongoose"
import { IConversation, IMessage, IMedia } from "../types/models.types"
import MediaSchema from "./shared/Media.schema"


// The documents created by this scheme should be of the type IMessage
const MessageSchema = new Schema<IMessage>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      default: "",
    },
    media: {
      type: MediaSchema,
      default: undefined,
    },
    location: {
      type: {
           name: { type: String },
           lat: { type: Number },
           lng: { type: Number },
      },
      default: undefined, 
      _id: false,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

// ─── Validation: message must have content, media or location ─────────────────
MessageSchema.pre("save", function (next) {
  if (this.isNew && !this.content && !this.media && !this.location) {      //make sure that the message is new 
    throw new Error("Message must have content, media or location")
  }
  next()
})

// schema will produce documents of the type IConversation
const ConversationSchema = new Schema<IConversation>(
  {
    participants: {
      type: [Schema.Types.ObjectId],   //in [] we expect multiple participants
      ref: "User",
      required: true,
      validate: {
        validator: (val: mongoose.Types.ObjectId[]) => val.length === 2,
        message: "Conversation must have exactly 2 participants",
      },
    },
    messages: {
      type: [MessageSchema],   //in [] we expect an array 
      default: [],
    },
    lastMessage: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

// ─── fetch conversations for a user, sorted by most recent message ────────────
ConversationSchema.index({ participants: 1, lastMessage: -1 })

// ─── ensure only one conversation exists between two users ────────────────────
ConversationSchema.index({ participants: 1 }, { unique: true })

const Conversation = mongoose.model<IConversation>("Conversation", ConversationSchema)

export default Conversation