import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  createCommentService,
  getPostCommentsService,
  getCommentRepliesService,
  updateCommentService,
  deleteCommentService,
  likeCommentService,
  unlikeCommentService,
} from "./comments.service"

// ─── Create comment ───────────────────────────────────────────────────────────
export const createComment = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const file = req.file as Express.Multer.File
  const hasMediaPermission = req.user!.permissions.includes("comment:media") || req.user?.role === "admin"  //part of IUserAuth type, so its passed in req.user, ! tells TS trust me it exists
  const result = await createCommentService(req.user!._id, postId, req.body, file, hasMediaPermission)
  res.status(201).json(new ApiResponse(201, "Comment created", result))
})

// ─── Get comments for a post ──────────────────────────────────────────────────
export const getPostComments = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getPostCommentsService(postId, page, limit, req.user?._id)
  res.status(200).json(new ApiResponse(200, "Comments fetched", result))
})

// ─── Get replies for a comment ────────────────────────────────────────────────
export const getCommentReplies = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { commentId } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getCommentRepliesService(commentId, page, limit)
  res.status(200).json(new ApiResponse(200, "Replies fetched", result))
})

// ─── Update comment ───────────────────────────────────────────────────────────
export const updateComment = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { commentId } = req.params
  const result = await updateCommentService(commentId, req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, "Comment updated", result))
})

// ─── Delete comment ───────────────────────────────────────────────────────────
export const deleteComment = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { commentId } = req.params
  const {reason} = req.body;   //becomes undefined if no reason passed in
  const result = await deleteCommentService(commentId, req.user!._id, req.user!.role, reason)  //User role is included in IUserAuth
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Like comment ─────────────────────────────────────────────────────────────
export const likeComment = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { commentId } = req.params
  const result = await likeCommentService(commentId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Unlike comment ───────────────────────────────────────────────────────────
export const unlikeComment = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { commentId } = req.params
  const result = await unlikeCommentService(commentId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})