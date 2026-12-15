import { Router } from "express"
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  getUnreadCount,
} from "./notifications.controller"
import {verifyJWT} from "../../middleware/auth.middleware"

const router = Router()

// all notification routes require authentication
router.use(verifyJWT)

router.get("/", getNotifications)    
router.get("/unread-count", getUnreadCount)
router.patch("/:notificationId/read", markAsRead)
router.patch("/read-all", markAllAsRead)
router.delete("/:notificationId", deleteNotification)
router.delete("/", deleteAllNotifications)

export default router