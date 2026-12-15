import { Router } from "express"
import {
  createBlog,
  uploadBlogMedia,
  getBlogs,
  getBlogBySlug,
  getAuthorBlogs,
  updateBlog,
  archiveBlog,
  deleteBlog,
  getBlogForEdit,
  republishBlog
} from "./blogs.controller"
import {verifyJWT} from "../../middleware/auth.middleware"
import { requirePermission, requireRole, requireRoleOrPermission } from "../../middleware/rbac.middleware"
import validate from "../../middleware/validate.middleware"
import { createBlogSchema, updateBlogSchema } from "./blogs.validation"
import { upload } from "../../middleware/upload.middleware"


const router = Router()

// why put here? must come before "/:slug" otherwise it will just treat "my-blogs" as a slug. 
// must be logged in, admin or user with permission.
router.get("/my-blogs", verifyJWT, requireRoleOrPermission(["admin"], ["blog:write"]), getAuthorBlogs)  //including draft and archived  

// ─── Public routes ────────────────────────────────────────────────────────────
router.get("/", getBlogs)
router.get("/:slug", getBlogBySlug)


// ─── Author only routes ───────────────────────────────────────────────────────
router.use(verifyJWT)

// mod + admin or the author can archive a blog post or republish it 
router.patch("/:blogId/archive", requireRoleOrPermission(["moderator", "admin"], ["blog:write"]), archiveBlog)
router.patch("/:blogId/republish", requireRoleOrPermission(["moderator", "admin"], ["blog:write"]), republishBlog)  //author can only republish it if they archived it


router.use(requireRoleOrPermission(["admin"], ["blog:write"]))  // only authors and admins are allowed here

router.post("/", upload.single("coverImage"), validate(createBlogSchema), createBlog)           
router.post("/upload-media", upload.single("media"), uploadBlogMedia)   //upload blog media 
router.put("/:blogId", upload.single("coverImage"), validate(updateBlogSchema), updateBlog)
router.get("/my-blogs/:blogId", getBlogForEdit)   //both admin can author can get a blog for editing because umm even the admin is allowed to write their own blogs. 


// author + admin can delete 
router.delete("/:blogId", deleteBlog)




export default router
 

