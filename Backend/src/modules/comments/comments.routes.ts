import { Router } from "express"
import {
  createComment,
  getPostComments,
  getCommentReplies,
  updateComment,
  deleteComment,
  likeComment,
  unlikeComment,
} from "./comments.controller"
import {verifyJWT} from "../../middleware/auth.middleware"
import validate from "../../middleware/validate.middleware"
import { createCommentSchema, updateCommentSchema } from "./comments.validation"
import { upload } from "../../middleware/upload.middleware"

const router = Router()

// ─── Public routes ────────────────────────────────────────────────────────────
router.get("/post/:postId", getPostComments)
router.get("/:commentId/replies", getCommentReplies)  

// ─── Protected routes ─────────────────────────────────────────────────────────
router.use(verifyJWT)

router.post("/post/:postId", upload.single("media"), validate(createCommentSchema), createComment)
router.put("/:commentId", validate(updateCommentSchema), updateComment)
router.delete("/:commentId", deleteComment)
router.post("/:commentId/like", likeComment)
router.delete("/:commentId/like", unlikeComment)

export default router