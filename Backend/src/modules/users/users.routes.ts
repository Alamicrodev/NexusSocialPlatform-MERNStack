import { Router } from "express"
import {
  getMe,
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  updateNotificationSettings,
  searchUsers,
} from "./users.controller"
import { verifyJWT , verifyJWTOptional} from "../../middleware/auth.middleware"
import validate from "../../middleware/validate.middleware"
import { updateProfileSchema, updateNotificationSettingsSchema, updatePreferencesSchema } from "./users.validation"
import { upload } from "../../middleware/upload.middleware"
import { updatePasswordSchema } from "./users.validation"
import { updatePassword, updatePreferences } from "./users.controller"


const router = Router()

// ─── Protected /me routes first ───────────────────────────────────────────────
router.get("/me", verifyJWT, getMe)           //get my profile 
router.put("/me", verifyJWT, upload.single("profilePicture"), validate(updateProfileSchema), updateProfile)   //update profile, including dp, excluding password

// update notification settings 
router.put("/me/notifications", verifyJWT, validate(updateNotificationSettingsSchema), updateNotificationSettings)   //update notification settings: push notif, email notif 
// update password  
router.put("/me/password", verifyJWT, validate(updatePasswordSchema), updatePassword)
// update preferences settings 
router.put("/me/preferences", verifyJWT,  validate(updatePreferencesSchema), updatePreferences)

// ─── Public routes(thinking about this again, some of these should be private too) ────────────────────────────────────────────────────────────
router.get("/search", verifyJWT, searchUsers)    //added auth middleware 
router.get("/:username", verifyJWTOptional,  getUserProfile)   //only userProfile page should be Public, visitable through links 
router.get("/:username/followers", verifyJWT, getFollowers)   
router.get("/:username/following", verifyJWT, getFollowing)
      
// ─── Protected follow routes ──────────────────────────────────────────────────
router.post("/:username/follow", verifyJWT, followUser)      //username is being passed as a url parameter
router.delete("/:username/follow", verifyJWT, unfollowUser)  //username is being passed as a url parameter 
    
    
export default router
    
    
    
   
    