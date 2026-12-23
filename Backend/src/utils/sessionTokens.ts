import jwt from "jsonwebtoken"
import User from "../models/User.model"
import ApiError from "./apiError"
import { hashRefreshToken } from "./generateTokens"

// Allow overlapping requests to reuse the replacement for a short time.
export const REFRESH_REUSE_SECONDS = 10

// Check the signed replacement against the old token and its issue time.
export function findRecentRefreshSuccessor(tokens: string[], previousToken: string, userId: string) {
  const previousTokenHash = hashRefreshToken(previousToken)
  const now = Math.floor(Date.now() / 1000)
  return tokens.find((candidate) => {
    try {
      const claims = jwt.verify(candidate, process.env.JWT_REFRESH_SECRET as string)
      return typeof claims === "object" && claims._id === userId &&
        claims.previousTokenHash === previousTokenHash && typeof claims.iat === "number" &&
        now >= claims.iat && now - claims.iat <= REFRESH_REUSE_SECONDS
    } catch {
      return false
    }
  })
}

// Compare the token list when writing so concurrent rotations cannot restore revoked sessions.
export async function updateSessionTokens(
  userId: string,
  update: (tokens: string[]) => string[],
  passwordChange?: { password: string; newPasswordHash: string }
) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const user = await User.findById(userId).select("refreshTokens password")
    if (!user) {
      if (passwordChange) throw new ApiError(404, "User not found")
      return
    }
    if (passwordChange && user.password !== passwordChange.password) {
      throw new ApiError(409, "Password changed. Please try again.")
    }
    const tokens = update([...user.refreshTokens])
    const result = await User.updateOne(
      { _id: userId, refreshTokens: [...user.refreshTokens], ...(passwordChange ? { password: passwordChange.password } : {}) },
      { $set: { refreshTokens: tokens, ...(passwordChange ? { password: passwordChange.newPasswordHash } : {}) } }
    )
    if (result.matchedCount) return
  }
  throw new ApiError(409, "Session changed. Please try again.")
}
