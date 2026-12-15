import mongoose, { Schema } from "mongoose"
import bcrypt from "bcryptjs"
import { IUser } from "../types/models.types"

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username must be at most 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      minlength: [8, "Password must be at least 8 characters"],
      // not required because Google OAuth users won't have a password
    },
    profilePicture: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
      maxlength: [200, "Bio must be at most 200 characters"],
    },
    role: {
      type: String,
      enum: ["user", "moderator", "admin"],
      default: "user",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    // followers: {type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: []},  // not needed, redundant because we deal with this using Follow model 
    // following: {type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: []},  // its actually faster there due to indexing 
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
    refreshTokens: {
      type: [String],                        // in [] so an array of refresh tokens 
      default: [],
    },
    permissions: {
      type: [String],                       // an array of permission strings
      enum: ["comment:media", "blog:write", "post:story", "go:live", "create:poll"],
      default: [],
    },
    referralCount: {
      type: Number,
      default: 0,
    },
    referredBy: {
      type: String,
      trim: true,
    },
    preferences: {
      theme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "system",
      },
      language: {
        type: String,
        default: "en",
      },
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationExpires: {
      type: Date,
    },
    passwordResetToken: {
      type: String,
    },
    passwordResetExpires: {
      type: Date,
    },
    stripeSubscriptionId: {
      type: String, 
      required: false,
      default: undefined,
    }

  },
  { timestamps: true }  // automatically adds createdAt and updatedAt
)

// ─── Hash password before saving ──────────────────────────────────────────────
UserSchema.pre("save", async function (next) {
  // only hash if password was modified (not on every save)
  if (!this.isModified("password") || !this.password) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// ─── Instance method to compare passwords 
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model<IUser>("User", UserSchema)

export default User





