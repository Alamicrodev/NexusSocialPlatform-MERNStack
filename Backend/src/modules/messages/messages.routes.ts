import { Router } from "express"
import {
  getOrCreateConversation,
  getUnreadMessageCount, 
  getConversations,
  getConversation,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  deleteMessage,
  deleteConversation,
} from "./messages.controller"
import {verifyJWT} from "../../middleware/auth.middleware"
import { upload } from "../../middleware/upload.middleware"

const router = Router()

// all message routes require authentication
router.use(verifyJWT)

// ─── Conversation routes ──────────────────────────────────────────────────────
router.get("/", getConversations)    //through userID      
router.get("/unread-count", getUnreadMessageCount)    //get total unreadCount 
router.get("/with/:username", getOrCreateConversation)
router.get("/:conversationId", getConversation)       //get conversations information
router.delete("/:conversationId", deleteConversation)

// ─── Message routes ───────────────────────────────────────────────────────────
router.get("/:conversationId/messages", getMessages)
router.post("/:conversationId/messages", upload.single("media"), sendMessage)
router.patch("/:conversationId/messages/read", markMessagesAsRead)
router.delete("/:conversationId/messages/:messageId", deleteMessage)




export default router