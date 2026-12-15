import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  createPostService,
  getPostService,
  updatePostService,
  deletePostService,
  likePostService,
  unlikePostService,
  getGlobalFeedService,
  getPersonalFeedService,
  getUserPostsService,
  getPostsByTagService,
} from "./posts.service"

// ─── Create post ──────────────────────────────────────────────────────────────
export const createPost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[]      //req.files array attached by mulder upload middleware
  const result = await createPostService(req.user!._id, req.body, files)
  res.status(201).json(new ApiResponse(201, "Post created", result))
})

// ─── Get post ─────────────────────────────────────────────────────────────────
export const getPost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const result = await getPostService(postId, req.user?._id)
  res.status(200).json(new ApiResponse(200, "Post fetched", result))
})

// ─── Update post ──────────────────────────────────────────────────────────────
export const updatePost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const result = await updatePostService(postId, req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, "Post updated", result))
})

// ─── Delete post ──────────────────────────────────────────────────────────────
export const deletePost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const { reason } = req.body   //becomes undefined if not given
  const result = await deletePostService(postId, req.user!._id, req.user!.role, reason)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Like post ────────────────────────────────────────────────────────────────
export const likePost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const result = await likePostService(postId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Unlike post ──────────────────────────────────────────────────────────────
export const unlikePost = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { postId } = req.params
  const result = await unlikePostService(postId, req.user!._id)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Get global feed ──────────────────────────────────────────────────────────
export const getGlobalFeed = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getGlobalFeedService(page, limit, req.user?._id)
  res.status(200).json(new ApiResponse(200, "Global feed fetched", result))
})
 
// ─── Get personal feed ────────────────────────────────────────────────────────
export const getPersonalFeed = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getPersonalFeedService(req.user!._id, page, limit)
  res.status(200).json(new ApiResponse(200, "Personal feed fetched", result))
})

// ─── Get user posts ───────────────────────────────────────────────────────────
export const getUserPosts = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getUserPostsService(username, page, limit, req.user?._id)
  res.status(200).json(new ApiResponse(200, "User posts fetched", result))
})

// ─── Get posts by tag ─────────────────────────────────────────────────────────
export const getPostsByTag = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { tag } = req.params
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const result = await getPostsByTagService(tag, page, limit, req.user?._id)
  res.status(200).json(new ApiResponse(200, "Posts fetched", result))
})








