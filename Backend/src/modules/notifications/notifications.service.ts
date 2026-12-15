import Notification from "../../models/Notification.model"
import ApiError from "../../utils/apiError"
import { INotification } from "../../types/models.types"

interface NotificationsResult {
  notifications: INotification[]
  total: number
  unreadCount: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}

// ─── Get notifications ────────────────────────────────────────────────────────
export const getNotificationsService = async (
  userId: string,
  page: number,
  limit: number
): Promise<NotificationsResult> => {
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId })
      .populate("sender", "username profilePicture")   //username followed you: show their avatar 
      .populate("post", "text media")                  //post: show post media in preview 
      .sort({ createdAt: -1 })                         //don't worry we have recipient indexed in model, and are limiting to only like 20 entries, it won't be slow 
      .skip((page - 1) * limit)                        //plus the post and sender are saved by their ids which is always indexed, its not slow
      .limit(limit),
    Notification.countDocuments({ recipient: userId }),
    Notification.countDocuments({ recipient: userId, read: false }),
  ])

  return { notifications, total, unreadCount, page, limit }
}


// ─── Mark notification as read ────────────────────────────────────────────────
export const markAsReadService = async (
  notificationId: string,
  userId: string
): Promise<MessageResult> => {
  const notification = await Notification.findById(notificationId)
  if (!notification) throw new ApiError(404, "Notification not found")

  // make sure user owns this notification
  if (notification.recipient.toString() !== userId) {          
    throw new ApiError(403, "Not authorized")
  }    

  notification.read = true
  await notification.save()

  return { message: "Notification marked as read" }
}


// ─── Mark all notifications as read ──────────────────────────────────────────
export const markAllAsReadService = async (
  userId: string
): Promise<MessageResult> => {
  await Notification.updateMany(
    { recipient: userId, read: false },     //bulk update ;)
    { read: true }
  )

  return { message: "All notifications marked as read" }
}

// ─── Delete notification ──────────────────────────────────────────────────────
export const deleteNotificationService = async (
  notificationId: string,
  userId: string, 
  userRole: string,
): Promise<MessageResult> => {
  const notification = await Notification.findById(notificationId)
  if (!notification) throw new ApiError(404, "Notification not found")   

  //the admin can also delete notifications   
  const isRecipient = notification.recipient.toString() === userId
  const isAdmin = userRole === "admin"

  if (!isRecipient && !isAdmin) {
    throw new ApiError(403, "Not authorized")
  }

  await notification.deleteOne()

  return { message: "Notification deleted" }
}

// ─── Delete all notifications ─────────────────────────────────────────────────
export const deleteAllNotificationsService = async (
  userId: string
): Promise<MessageResult> => {
  await Notification.deleteMany({ recipient: userId })
  return { message: "All notifications deleted" }
}

// ─── Get unread count ─────────────────────────────────────────────────────────
export const getUnreadCountService = async (
  userId: string
): Promise<{ unreadCount: number }> => {
  const unreadCount = await Notification.countDocuments({
    recipient: userId,
    read: false,
  })
  return { unreadCount }
}