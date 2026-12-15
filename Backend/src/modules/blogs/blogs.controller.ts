import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import ApiError from "../../utils/apiError"
import {
  createBlogService,
  uploadBlogMediaService,
  getBlogsService,
  getBlogBySlugService,
  getAuthorBlogsService,
  updateBlogService,
  archiveBlogService,
  deleteBlogService,
  getBlogForEditService,
  republishBlogService,
} from "./blogs.service"

// ________ create blog _____________________________________________________________
export const createBlog = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const file = req.file as Express.Multer.File
  const result = await createBlogService(req.user!._id, req.body, file)
  res.status(201).json(new ApiResponse(201, "Blog created", result))
})

//_________ upload blog media _________________________________________________________    //any media that we upload inside the blog post, not includeing docs 
export const uploadBlogMedia = asyncWrapper(async (req: Request, res: Response): Promise<void> => {    //we will upload using this controller
  const file = req.file as Express.Multer.File                                                         //then the blog content will only have link to it inside.
  if (!file) throw new ApiError(400, "No file provided")
  const result = await uploadBlogMediaService(file)
  res.status(200).json(new ApiResponse(200, "Media uploaded", result))
})

// ________ get all blogs(or with tags) _______________________________________________________________
export const getBlogs = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const { tag, author, search } = req.query as { tag?: string 
    author?: string,              //as is imp, because otherwise req.query is of the type parsedQs which is not compatiable
    search?: string,    
   }
  const result = await getBlogsService(page, limit, tag, author, search)
  res.status(200).json(new ApiResponse(200, "Blogs fetched", result))
})

// ________ get single blog(by slug) ______________________________________________ 
export const getBlogBySlug = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params
  const result = await getBlogBySlugService(slug)
  res.status(200).json(new ApiResponse(200, "Blog fetched", result))
})


// _______ get blogs by author __________________________________________
const STATUSES = ["draft", "published", "archived"] as const;   //as const is imp, because otherwise it will be of type string[] and not the string literal values "draft" | "published" | "archived".
type Status = (typeof STATUSES)[number];   //give me the type of STATUSES, and type should work on every element of STATUSES, so it will be "draft" | "published" | "archived"

//This is a type guard function that checks if the value is a valid status.
const isStatus = (value: unknown): value is Status =>
  typeof value === "string" && (STATUSES as readonly string[]).includes(value);  //typeScript .includes method only allows to check for values of the same type, which is literal string types "draft" | "published" | "archived" but value could be any string, so we need to cast STATUSES to readonly string[] so that it can accept any string value. 

export const getAuthorBlogs = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const status = isStatus(req.query.status) ? req.query.status : undefined
  const result = await getAuthorBlogsService(req.user!._id, page, limit, status)
  res.status(200).json(new ApiResponse(200, "Blogs fetched", result))
})


// ─── Get a blog for editing (author or admin) ─────────────────────────────────
export const getBlogForEdit = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await getBlogForEditService(
    req.user!._id,
    req.user!.role,
    req.params.blogId as string
  )
  res.status(200).json(new ApiResponse(200, "Blog fetched", result))
})


// _______ update blog _______________________________________________
// only works if draft or published
export const updateBlog = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { blogId } = req.params
  const file = req.file as Express.Multer.File
  const result = await updateBlogService(blogId, req.user!._id, req.body, file)
  res.status(200).json(new ApiResponse(200, "Blog updated", result))
})


// _______ archive blog (specifically created for admins and mods) _______________________________________________
export const archiveBlog = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { blogId } = req.params
  const { reason } = req.body 
  const result = await archiveBlogService(blogId, req.user!._id, req.user!.role, reason)
  res.status(200).json(new ApiResponse(200, "Blog archived", result))
})


//______ republish blog  _______________________________________________
export const republishBlog = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await republishBlogService(req.user!._id, req.user!.role, req.params.blogId as string)
  res.status(200).json(new ApiResponse(200, result.message, result))
})


// _______ delete blog ________________________________________________________
export const deleteBlog = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { blogId } = req.params
  const { reason } = req.body 
  const result = await deleteBlogService(blogId, req.user!._id, req.user!.role, reason)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})


