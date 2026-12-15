import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  getMyProfileService, 
  getUserProfileService,
  updateProfileService,
  followUserService,
  unfollowUserService,
  getFollowersService,
  getFollowingService,
  updateNotificationSettingsService,
  searchUsersService,
  updatePasswordService,
  updatePreferencesService
} from "./users.service"


// ─── Get own user profile ─────────────────────────────────────────────────
export const getMe = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await getMyProfileService(req.user!._id)  //req.user can also be undefined, with ! we are primising TS that it exists because we came from JWT verification middleware.
  res.status(200).json(new ApiResponse(200, "Profile fetched", result))   // returns result {user}
  // returns every info about personal profile except tokens, expires and passwords.
})

// ─── Update own user profile ───────────────────────────────────────────────────────────
// Put request
export const updateProfile = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await updateProfileService(req.user!._id, req.body, req.file)  //req.file has the profile picture that we will upload to cloudinary 
  res.status(200).json(new ApiResponse(200, "Profile updated", result))
})

// ─── Update account notification settings ─────────────────────────────────────────────
// Put request
export const updateNotificationSettings = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await updateNotificationSettingsService(req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, "Notification settings updated", result))
})

// ___ Update account Password __________________________________________________________
// Put request 
export const updatePassword = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
 
  //Pass in the current refresh token > keep it and remove all others > logs out of all other devices. 
  const currentRefreshToken = req.isMobile ? req.body.refreshToken : req.cookies.refreshToken

  const result = await updatePasswordService(currentRefreshToken , req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ___ Update own preferences ___________________________________________________________
// Put request 
export const updatePreferences = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await updatePreferencesService(req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, "Preferences updated", result))
})


// ─── Search users ─────────────────────────────────────────────────────────────
export const searchUsers = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { q } = req.query as { q: string }     //destructure q from req.query and then giving it a type of string, this may be the search term? 
  // note: you could also have done: const q  = req.query.q as string  it does exactly the same this :) 
  const page = Number(req.query.page) || 1        
  const limit = Number(req.query.limit) || 20
  const result = await searchUsersService(q, page, limit)
  res.status(200).json(new ApiResponse(200, "Users fetched", result))
})

// ─── Get user profile by username ─────────────────────────────────────────────
export const getUserProfile = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await getUserProfileService(username, req.user?._id)    
  res.status(200).json(new ApiResponse(200, "Profile fetched", result))    // returns result {user , isFollowing}
})


// ─── Get followers ────────────────────────────────────────────────────────────
export const getFollowers = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await getFollowersService(username, page, limit)
  res.status(200).json(new ApiResponse(200, "Followers fetched", result))
})

// ─── Get following ────────────────────────────────────────────────────────────
export const getFollowing = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await getFollowingService(username, page, limit)
  res.status(200).json(new ApiResponse(200, "Following fetched", result))
})



// ─── Follow user ──────────────────────────────────────────────────────────────
export const followUser = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params    //data that comes in the url itself eg /users/alamicrodev  from users/:username/
  const result = await followUserService(req.user!._id, username)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Unfollow user ────────────────────────────────────────────────────────────
export const unfollowUser = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params    //data that comes in the url itself eg /users/alamicrodev  from users/:username/
  const result = await unfollowUserService(req.user!._id, username)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})
