import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  getNotificationsService,
  markAsReadService,
  markAllAsReadService,
  deleteNotificationService,
  deleteAllNotificationsService,
  getUnreadCountService,
} from "./notifications.service"


// ─── Get notifications ────────────────────────────────────────────────────────
export const getNotifications = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await getNotificationsService(req.user!._id, page, limit)
  res.status(200).json(new ApiResponse(200, "Notifications fetched", result))
})

// ─── Mark notification as read ────────────────────────────────────────────────
export const markAsRead = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { notificationId } = req.params
  const result = await markAsReadService(notificationId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Mark all as read ─────────────────────────────────────────────────────────
export const markAllAsRead = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await markAllAsReadService(req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Delete notification ──────────────────────────────────────────────────────
export const deleteNotification = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { notificationId } = req.params
  const result = await deleteNotificationService(notificationId, req.user!._id, req.user!.role)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Delete all notifications ─────────────────────────────────────────────────
export const deleteAllNotifications = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await deleteAllNotificationsService(req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Get unread count ─────────────────────────────────────────────────────────
export const getUnreadCount = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await getUnreadCountService(req.user!._id)
  res.status(200).json(new ApiResponse(200, "Unread count fetched", result))
})