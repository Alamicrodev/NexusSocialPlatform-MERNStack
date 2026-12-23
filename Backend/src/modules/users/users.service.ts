import bcrypt from "bcryptjs"
import { findRecentRefreshSuccessor, updateSessionTokens } from "../../utils/sessionTokens"
import User from "../../models/User.model"
import Follow from "../../models/Follow.model"
import ApiError from "../../utils/apiError"
import { uploadToCloudinary, deleteFromCloudinary } from "../../middleware/upload.middleware"
import { UpdateProfileInput, UpdateNotificationSettingsInput, UpdatePasswordInput, UpdatePreferencesInput } from "./users.validation"
import { IUserAuth } from "../../types/express.d"
import { IUser, SafeUser } from "../../types/models.types"
import { StringExpressionOperatorReturningArray, Types } from "mongoose"
import { refreshToken } from "../auth/auth.controller"

// ─── Get own profile ──────────────────────────────────────────────────────────
export const getMyProfileService = async (userId: string): Promise<{user: SafeUser, hasPassword: boolean, followersCount: number, followingCount: number}> => {

  const [user, passwordExists, followersCount, followingCount] = await Promise.all([
    User.findById(userId).select(
      "-password -refreshTokens -emailVerificationToken -emailVerificationExpires -passwordResetToken -passwordResetExpires"
    ),
    // a filter-only query, so it never loads the hash
    User.exists({ _id: userId, password: { $exists: true, $nin: [null, ""] } }),  //returns {_id: } if a user with this id and existant password exists, otherwise returns null. 
    Follow.countDocuments({ following: userId }),
    Follow.countDocuments({ follower: userId }),  
  ])

  if (!user) throw new ApiError(404, "User not found")

  //hasPassword is necessary because in the security tab in frontend, we need to know if this is a google Oauth account, because they will not be allowed to change their password. 
  return { user, hasPassword: !!passwordExists, followersCount, followingCount }   //return myuser details and followers and following count
}


// ─── Update own profile ───────────────────────────────────────────────────────────
// put request: does not update password, preferences or notification settings.
export const updateProfileService = async (
  userId: string,
  data: UpdateProfileInput,
  file?: Express.Multer.File      
): Promise<{user: SafeUser}> => {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, "User not found")   //incase no user found

  // check username taken if changing it
  if (data.username && (data.username !== user.username)) {   //data.username exists? && its different from the last username right? 
    const existingUsername = await User.findOne({ username: data.username })   
    if (existingUsername) throw new ApiError(409, "Username already taken")   //user already exists username, throw error.
  }

  // handle profile picture upload
  if (file) {   //file passed in by mulder upload middleware from upload.middleware.ts (added middleware in route)
    // delete old profile picture from cloudinary if exists
    if (user.profilePicture) {
      const publicId = user.profilePicture.split("/").pop()?.split(".")[0]    //split by / -> get the last element -> split by . to remove extention and just get public id. 
      if (publicId) await deleteFromCloudinary(`nexus/avatars/${publicId}`)   //from upload.middleware.ts
    }

    const { url } = await uploadToCloudinary(file, "nexus/avatars")          //from upload.middleware.ts
    user.profilePicture = url
  }

  if (data.username) user.username = data.username  //already verified 
  if (data.bio !== undefined) user.bio = data.bio

  
  try {
    await user.save()
  } catch (err: any) {
    //we already did a safety on this username already exists before but this protects aginst the superrare race condition, when two users update profile username at the same time at the same moment. 
    if (err.code === 11000) throw new ApiError(409, "Username already taken")
    throw err
  }

  //you don't wanna return the user with everything lol 
  const safeUser = await User.findById(userId).select(
  "-password -refreshTokens -emailVerificationToken -emailVerificationExpires -passwordResetToken -passwordResetExpires"
  )
  return { user: safeUser as SafeUser }

}


// ─── Update account notification settings ─────────────────────────────────────────────
export const updateNotificationSettingsService = async (
  userId: string,
  data: UpdateNotificationSettingsInput
): Promise<{notifications:  {email: boolean; push: boolean}}> => {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, "User not found") //error handling middleware deals with this 

  user.notifications = data //updating notification settings  
  await user.save()

  return { notifications: user.notifications }
}


// ___ Update account password service ___________________________________________________
export const updatePasswordService = async (
  currentRefreshToken: string,
  userId: string,
  data: UpdatePasswordInput
): Promise<{message: string}> =>  {
  // fetch full user with password
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, "User not found")

  // google oauth users have no password (makes sense)
  if (!user.password) {
    throw new ApiError(400, "This account uses Google login and has no password")
  }

  // verify current password
  const isCurrentPasswordCorrect = await user.comparePassword(data.currentPassword)  //comparePassword is a method created on user model.
  if (!isCurrentPasswordCorrect) {
    throw new ApiError(401, "Current password is incorrect")
  }

  // Query updates bypass the save hook, so hash the password explicitly.
  const hashedPassword = await bcrypt.hash(data.newPassword, 10)
  await updateSessionTokens(userId, (tokens) => {
    const current = tokens.includes(currentRefreshToken)
      ? currentRefreshToken
      : currentRefreshToken && findRecentRefreshSuccessor(tokens, currentRefreshToken, userId)
    return current ? [current] : []
  }, { password: user.password, newPasswordHash: hashedPassword })

  return { message: "Password updated successfully. Note: You will be logged out of all other devices." }
}


// ____ Update own preferences service _______________________________________________
export const updatePreferencesService = async (
  userId: string,
  data: UpdatePreferencesInput
): Promise<{ preferences: { theme: string; language: string } }> => {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, "User not found")

  if (data.theme) user.preferences.theme = data.theme
  if (data.language) user.preferences.language = data.language
  await user.save()

  return { preferences: user.preferences }
}



// ─── Search users ─────────────────────────────────────────────────────────────
export const searchUsersService = async (query: string, page: number, limit: number)
: Promise<{users: IUser[]; total: number; page: number; limit: number}> => {
  const users = await User.find({
    $or: [
      { username: { $regex: query, $options: "i" } },  // case insensitive
      { bio: { $regex: query, $options: "i" } },
    ],
    isVerified: true,
    isBanned: false,
  })
    .select("username profilePicture bio")
    .skip((page - 1) * limit)   //
    .limit(limit)

  const total = await User.countDocuments({
    $or: [
      { username: { $regex: query, $options: "i" } },   //case insensitive 
      { bio: { $regex: query, $options: "i" } },
    ],
    isVerified: true,
    isBanned: false,
  })

  return { users, total, page, limit }
}


// ─── Get public profile ───────────────────────────────────────────────────────
export const getUserProfileService = async (username: string, currentUserId?: string)
: Promise<{user: IUser, followersCount: number, followingCount: number, isFollowing: boolean}> => {
  const user = await User.findOne({ username }).select(
    "username profilePicture bio createdAt"
  )
  if (!user) throw new ApiError(404, "User not found")

   // get followers and following counts from Follow model — fast because of indexes
   // checks if logged in user is following this public profile 
  const [followersCount, followingCount, isFollowing] = await Promise.all([
    Follow.countDocuments({ following: user._id }),
    Follow.countDocuments({ follower: user._id }),
    currentUserId   //does current userId exist? (from req.user aka the loggedIn user)
      ? Follow.findOne({ follower: currentUserId, following: user._id }).then(f => !!f)
      : Promise.resolve(false), //is following is false by default, if no logged in user 
  ])

  return { user, followersCount, followingCount, isFollowing}
}


// ─── Get followers ────────────────────────────────────────────────────────────
export const getFollowersService = async (username: string, page: number, limit: number)
: Promise<{users: Types.ObjectId[]; total: number; page: number; limit: number}> => {
  const user = await User.findOne({ username })           //first find the user
  if (!user) throw new ApiError(404, "User not found")


  const followers = await Follow.find({ following: user._id })   //get followers of the user using userID
    .populate("follower", "username profilePicture bio")
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 })

  const total = await Follow.countDocuments({ following: user._id })

  return { users: followers.map(f => f.follower), total, page, limit }
}

// ─── Get following ────────────────────────────────────────────────────────────
export const getFollowingService = async (username: string, page: number, limit: number)
: Promise<{users: Types.ObjectId[]; total: number; page: number; limit: number}> => {

    const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")   //check if username exists 

  const following = await Follow.find({ follower: user._id })   //find get following of the user using userID
    .populate("following", "username profilePicture bio")
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 })

  const total = await Follow.countDocuments({ follower: user._id })

  return { users: following.map(f => f.following), total, page, limit }
}



// ─── Follow user ──────────────────────────────────────────────────────────────
export const followUserService = async (followerId: string, username: string)
: Promise<{message: string}> => {
  const userToFollow = await User.findOne({ username })   //find the user by their username which we get from req.params
  if (!userToFollow) throw new ApiError(404, "User not found")      

  if (userToFollow._id.toString() === followerId) {
    throw new ApiError(400, "You cannot follow yourself")  
  }

  // Follow model's unique index handles duplicate follows
  await Follow.create({
    follower: followerId,
    following: userToFollow._id,
  })

  return { message: `You are now following ${username}` }
}


// ─── Unfollow user ────────────────────────────────────────────────────────────
export const unfollowUserService = async (followerId: string, username: string)
: Promise<{message: string}> => {
  const userToUnfollow = await User.findOne({ username })   //the username we got from req.params in the url 
  if (!userToUnfollow) throw new ApiError(404, "User not found")

  const follow = await Follow.findOneAndDelete({     //findone 
    follower: followerId,
    following: userToUnfollow._id,
  })

  if (!follow) throw new ApiError(400, "You are not following this user")

  return { message: `You have unfollowed ${username}` }   
}
