import { Router } from "express"
import {
  createPost,
  getPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  getGlobalFeed,
  getPersonalFeed,
  getUserPosts,
  getPostsByTag,
} from "./posts.controller"
import {verifyJWT, verifyJWTOptional} from "../../middleware/auth.middleware"
import validate from "../../middleware/validate.middleware"
import { createPostSchema, updatePostSchema } from "./posts.validation"
import { upload } from "../../middleware/upload.middleware"

const router = Router()

// ─── Public routes ────────────────────────────────────────────────────────────
router.get("/feed/global", getGlobalFeed)     //posts from all users 
router.get("/:postId", verifyJWTOptional, getPost)               //get a specific post

// ___ Public routes, (may require current user) _______________________________
router.get("/user/:username", verifyJWTOptional, getUserPosts)   //posts from a user   (needed on profile page)                                   //personal feed of all following 
router.get("/tag/:tag", verifyJWTOptional, getPostsByTag)        //posts from a tag 


// ─── Protected routes ─────────────────────────────────────────────────────────
router.use(verifyJWT)                         //all routes below now have authentication mandatory 

router.get("/feed/personal", getPersonalFeed)      
router.post("/", upload.array("media", 10), validate(createPostSchema), createPost)    //create a post 
router.put("/:postId", validate(updatePostSchema), updatePost)                         //update post 
router.delete("/:postId", deletePost)                                                  //delete post 
router.post("/:postId/like", likePost)                                                 //like a post 
router.delete("/:postId/like", unlikePost)                                             //unlike a post 


// crud of the comments we will do in the comment model, its ideal :) 

export default router