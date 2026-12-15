import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  getOrCreateConversationService,
  getUnreadMessageCountService,
  getConversationService,
  getConversationsService,
  getMessagesService,
  sendMessageService,
  markMessagesAsReadService,
  getUnreadMessagesCountService,
  deleteMessageService,
  deleteConversationService,
} from "./messages.service"

// ─── Get or create conversation ───────────────────────────────────────────────
export const getOrCreateConversation = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const result = await getOrCreateConversationService(req.user!._id, username)
  res.status(200).json(new ApiResponse(200, "Conversation fetched", result))
})

// ___ Get unread messages counts _______________________________________________________
export const getUnreadMessageCount = asyncWrapper(async (req, res) => {
  const unreadCount = await getUnreadMessageCountService(req.user!._id)

  res.status(200).json(new ApiResponse(200, "Unread count fetched", { unreadCount }))
})


// ─── Get all conversations ────────────────────────────────────────────────────
export const getConversations = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1           
  const limit = Number(req.query.limit) || 20
  const result = await getConversationsService(req.user!._id, page, limit)
  res.status(200).json(new ApiResponse(200, "Conversations fetched", result))
})

// ─── Get a single conversation ─────────────────────────────────────────────────
export const getConversation = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params
  const result = await getConversationService(conversationId, req.user!._id)
  res.status(200).json(new ApiResponse(200, "Conversation fetched", result))
})

// ─── Get messages ─────────────────────────────────────────────────────────────
export const getMessages = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 30
  const result = await getMessagesService(conversationId, req.user!._id, page, limit)
  res.status(200).json(new ApiResponse(200, "Messages fetched", result))
})

// ─── Send message ─────────────────────────────────────────────────────────────
// post 
export const sendMessage = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params
  const { content } = req.body
  const location = req.body.location ? JSON.parse(req.body.location) : undefined  
  const file = req.file as Express.Multer.File   //through the mulder upload middleware 
  const result = await sendMessageService(conversationId, req.user!._id, content, file, location)
  res.status(201).json(new ApiResponse(201, "Message sent", result))
})

// ─── Mark messages as read ────────────────────────────────────────────────────
export const markMessagesAsRead = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params
  const result = await markMessagesAsReadService(conversationId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ____ Get unread messages count ________________________________________________
export const getUnreadMessagesCount = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await getUnreadMessagesCountService(req.user!._id)
  res.status(200).json(new ApiResponse(200, "Unread count fetched", result))
})

// ─── Delete message ───────────────────────────────────────────────────────────
export const deleteMessage = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId, messageId } = req.params
  const result = await deleteMessageService(conversationId, messageId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Delete conversation ──────────────────────────────────────────────────────
export const deleteConversation = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params
  const result = await deleteConversationService(conversationId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})