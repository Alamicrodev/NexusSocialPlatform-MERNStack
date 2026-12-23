import jwt from "jsonwebtoken"
import crypto from "crypto"
import { IUserAuth } from "../../types/express"
import User from "../../models/User.model"
import ApiError from "../../utils/apiError"
import { generateAccessToken, generateRefreshToken } from "../../utils/generateTokens"
import { findRecentRefreshSuccessor, updateSessionTokens } from "../../utils/sessionTokens"
import sendEmail from "../../utils/sendEmail"
import { buildBackendUrl, buildFrontendUrl } from "../../utils/appUrls"
import { SignupInput, LoginInput } from "./auth.validation"
import { ZodEmail } from "zod"
import { IUser } from "../../types/models.types"

//This is the place where we have authentication services 
//We will create the controllers for these elsewhere 

// Interfaces/Data types 
interface SignupResult {
  message: string
  email: string
}

interface LoginResult {
  accessToken: string
  refreshToken: string
  user: IUserAuth
}

interface TokenResult {
  accessToken: string
  refreshToken: string
  user: IUserAuth
}

interface VerifyEmailResult {
  message: string
  accessToken: string
  refreshToken: string
  user: IUserAuth
}



interface MessageResult {
  message: string
}



// ─── Signup ───────────────────────────────────────────────────────────────────
export const signupService = async (data: SignupInput): Promise<SignupResult> => {
  const { username, email, password, referredBy } = data

  // check if user already exists
  // check email first
  const existingEmail = await User.findOne({ email })
  if (existingEmail) {
    throw new ApiError(409, "Email already exists")
  }

  // check username separately
  const existingUsername = await User.findOne({ username })
  if (existingUsername) {
    throw new ApiError(409, "Username already taken")
  }


  // generate email verification token
  const emailVerificationToken = crypto.randomBytes(32).toString("hex") 
  const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  // Build the API link with URLSearchParams so a trailing slash cannot create `//api`.
  const verificationUrl = buildBackendUrl("/api/v1/auth/verify-email", { token: emailVerificationToken })

  // create user
  const user = await User.create({
    username,
    email,
    password,
    emailVerificationToken,
    emailVerificationExpires,
  })

  // send verification email
  await sendEmail({
    to: email,
    subject: "Verify your Nexus account",
    html: `
      <h1>Welcome to Nexus, ${username}!</h1>
      <p>Click the link below to verify your email address.</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    `,
  })

  // Store the referrer's username on the new user now, but do NOT increment referralCount yet.
  // The referral is only counted once the new user verifies their email in verifyEmailService,
  // preventing unverified/spam signups from inflating referral counts.
  if (referredBy && referredBy !== username) {
    user.referredBy = referredBy
    await user.save()
  }



  return { message: "Account created. Verify email", email: email }
}


// ─── Resend Verification Email ────────────────────────────────────────────────
export const resendVerificationEmailService = async (email: string): Promise<MessageResult> => {
  const user = await User.findOne({ email })

  // don't reveal if email exists or not
  if (!user) {
     throw new ApiError(404, "No account found with that email")
  }

  // if already verified no need to resend
  if (user.isVerified) {
    throw new ApiError(400, "Email is already verified")
  }

  // generate new token
  const emailVerificationToken = crypto.randomBytes(32).toString("hex")
  const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  // Use the same canonical URL builder as signup when sending a replacement link.
  const verificationUrl = buildBackendUrl("/api/v1/auth/verify-email", { token: emailVerificationToken })

  user.emailVerificationToken = emailVerificationToken
  user.emailVerificationExpires = emailVerificationExpires
  await user.save()

  await sendEmail({
    to: email,
    subject: "Verify your Nexus account",
    html: `
      <h1>Email Verification</h1>
      <p>Click the link below to verify your email address.</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    `,
  })

  return { message: "A verification link has been sent, please check your Email." }
}



// ─── Verify Email ─────────────────────────────────────────────────────────────
export const verifyEmailService = async (token: string): Promise<VerifyEmailResult> => {

  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },  // token not expired
  })

  if (!user) {
    throw new ApiError(400, "Invalid or expired verification token")  
    //we will deal with this error in the controller try/catch block. 
  }

  user.isVerified = true
  user.emailVerificationToken = undefined
  user.emailVerificationExpires = undefined
  await user.save()

  // generate tokens so user is logged in immediately
  const payload: IUserAuth = {
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    permissions: user.permissions,
  }

  const accessToken = generateAccessToken(payload)      //from src/utils/generateTokens
  const refreshToken = generateRefreshToken({_id: payload._id})

  user.refreshTokens.push(refreshToken)
  await user.save()


  // Credit the referrer only after the new user has verified their email address.
  // Since emailVerificationToken is cleared above, this block can only execute once per signup.
  if (user.referredBy) {
    const referrer = await User.findOne({ username: user.referredBy })

    if (referrer) {
      referrer.referralCount += 1

      // Automatically grant the "comment:media" permission once the referrer reaches 5 verified referrals
      if (
        referrer.referralCount >= 5 &&
        !referrer.permissions.includes("comment:media")
      ) {
        referrer.permissions.push("comment:media")
      }

      await referrer.save()
    }
    // If the referrer no longer exists, quietly continue without failing verification
  }


  return { 
    message: "Email verified successfully",
    accessToken,      
    refreshToken,
    user: payload,
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────
export const loginService = async (data: LoginInput): Promise<LoginResult> => {
  const { email, password } = data
 
   console.log(email, password);

  // find user
  const user = await User.findOne({ email })
  if (!user) {
    throw new ApiError(401, "Invalid credentials")  // intentionally vague for security
  }


  //if this user has no password saved, it means it was a google login
  if (user && !user.password) {
    throw new ApiError(
      401,
      "This account uses Google sign-in. Please use the Continue with Google button."
    )
  }


  // check password
  const isPasswordCorrect = await user.comparePassword(password)
  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid credentials")  // same message as above — don't reveal which field is wrong
  }
  
  //after password check, we don't wanna reveal the potential attackers that the account was banned or unverified
  
  // check if banned  
  if (user.isBanned) {
    throw new ApiError(403, "Your account has been banned", "ACCOUNT_BANNED")
  }

  // check if verified 
  if (!user.isVerified) {
    throw new ApiError(403, "Please verify your account through the link sent to your inbox.", "EMAIL_NOT_VERIFIED")
  }


  // generate tokens
  const payload = {
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    permissions: user.permissions,
  }

  const accessToken = generateAccessToken(payload)
  const refreshToken = generateRefreshToken({_id: payload._id})

  // save refresh token to db
  user.refreshTokens.push(refreshToken)
  await user.save()

  return { accessToken, refreshToken, user: payload }
}



// ─── Refresh Token ────────────────────────────────────────────────────────────
export const refreshTokenService = async (token: string): Promise<TokenResult> => {
  // this is esentially, to get a new accessToken and also refresh existing refreshToken(extends 30d expiry on it, so active users never get logged out)

  if (!token) {
    throw new ApiError(401, "No refresh token provided")
  }

  // verify token is correct
   let decoded : IUserAuth;
  try {
   decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as IUserAuth
  }
  catch (err) {
    // TokenExpiredError, JsonWebTokenError, etc. > all mean "this refresh token is no longer valid"
    throw new ApiError(401, "Invalid or expired refresh token")
  }

  if (typeof decoded !== "object" || typeof decoded._id !== "string") {
    throw new ApiError(401, "Invalid refresh token")
  }

  const replacement = generateRefreshToken({ _id: decoded._id }, token)
  // MongoDB checks the old token and replaces it in one atomic update.
  let user = await User.findOneAndUpdate(
    { _id: decoded._id, refreshTokens: token, isBanned: false },
    [{ $set: { refreshTokens: { $concatArrays: [
      { $filter: { input: "$refreshTokens", cond: { $ne: ["$$this", token] } } },
      [replacement],
    ] } } }],
    { new: true }
  )
  let refreshToken = replacement
  if (!user) {
    // Another request may already have rotated this token. Reuse its replacement briefly.
    user = await User.findOne({ _id: decoded._id, isBanned: false })
    const recent = user && findRecentRefreshSuccessor(user.refreshTokens, token, decoded._id)
    if (!user || !recent) throw new ApiError(401, "Invalid refresh token")
    refreshToken = recent
  }

   const payload = {
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    permissions: user.permissions,
  }

   const newAccessToken = generateAccessToken(payload)


  return { accessToken: newAccessToken, refreshToken, user: payload }
}


// ─── Logout ───────────────────────────────────────────────────────────────────
export const logoutService = async (token: string): Promise<MessageResult> => {
  let userId: string
  try {
    const claims = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string, { ignoreExpiration: true })
    if (typeof claims !== "object" || typeof claims._id !== "string") return { message: "Logged out successfully" }
    userId = claims._id
  } catch {
    return { message: "Logged out successfully" }
  }

  // Retry if a refresh changed the token list while logout was being processed.
  await updateSessionTokens(userId, (tokens) => {
    const replacement = findRecentRefreshSuccessor(tokens, token, userId)
    return tokens.filter((t) => t !== token && t !== replacement)
  })
  return { message: "Logged out successfully" }
}

// ─── Forgot Password ──────────────────────────────────────────────────────────
export const forgotPasswordService = async (email: string): Promise<MessageResult> => {
  const user = await User.findOne({ email })

  // don't reveal if email exists or not
  if (!user) {
    return { message: "If that email exists, a reset link has been sent" }
  }

  const resetToken = crypto.randomBytes(32).toString("hex")
  user.passwordResetToken = resetToken
  user.passwordResetExpires = new Date(Date.now() + 1 * 60 * 60 * 1000) // 1 hour
  await user.save()

  // Build the frontend URL safely so CLIENT_URL trailing slashes cannot break the route.
  const resetUrl = buildFrontendUrl("/reset-password", { token: resetToken })
  await sendEmail({
    to: email,
    subject: "Reset your Nexus password",
    html: `
      <h1>Password Reset</h1>
      <p>Click the link below to reset your password.</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link expires in 1 hour.</p>
      <p>If you did not request this, ignore this email.</p>
    `,
  })
  return { message: "If that email exists, a reset link has been sent" }
}


// ─── Reset Password ───────────────────────────────────────────────────────────
export const resetPasswordService = async (token: string, password: string): Promise<MessageResult> => {
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },    //find user where password reset expires after current date
  })

  if (!user) {
    throw new ApiError(400, "Invalid or expired reset token")
  }

  user.password = password
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  // invalidate all sessions on password reset
  user.refreshTokens = []
  await user.save()

  return { message: "Password reset successfully. Please login again." }
}