import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  adminSearchUsersService,
  adminGetUserService,
  banUserService,
  unbanUserService,
  updateUserRoleService,
  updateUserPermissionsService,
  adminGetUserNotificationsService,
  adminDeleteNotificationService,
  sendEmailToUsersService,
} from "./admin.service"

// ─── Search users ─────────────────────────────────────────────────────────────
export const adminSearchUsers = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { q = "" } = req.query as { q: string }
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await adminSearchUsersService(q, page, limit)
  res.status(200).json(new ApiResponse(200, "Users fetched", result))
})

// ─── Get user ─────────────────────────────────────────────────────────────────
export const adminGetUser = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await adminGetUserService(username)
  res.status(200).json(new ApiResponse(200, "User fetched", result))
})

// ─── Ban user ─────────────────────────────────────────────────────────────────
export const banUser = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await banUserService(username, req.body, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Unban user ───────────────────────────────────────────────────────────────
export const unbanUser = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await unbanUserService(username)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Update user role ─────────────────────────────────────────────────────────
export const updateUserRole = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await updateUserRoleService(username, req.body, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Update user permissions ──────────────────────────────────────────────────
export const updateUserPermissions = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await updateUserPermissionsService(username, req.body)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Get user notifications ───────────────────────────────────────────────────
export const adminGetUserNotifications = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await adminGetUserNotificationsService(username, page, limit)
  res.status(200).json(new ApiResponse(200, "Notifications fetched", result))
})

// ─── Delete notification ──────────────────────────────────────────────────────
export const adminDeleteNotification = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { notificationId } = req.params
  const result = await adminDeleteNotificationService(notificationId)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Send email ───────────────────────────────────────────────────────────────
export const sendEmailToUsers = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await sendEmailToUsersService(req.body)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})