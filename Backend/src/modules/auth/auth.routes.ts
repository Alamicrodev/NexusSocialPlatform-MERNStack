import { Router } from "express"
import {
  signup,
  verifyEmail,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  resendVerificationEmail,
  exchangeCode,
  // googleMobileCallback   //uncomment if integrating google Oauth for mobile
} from "./auth.controller"
import validate from "../../middleware/validate.middleware"
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation"
import rateLimit  from "express-rate-limit"



const router = Router()

// ─── Public routes ────────────────────────────────────────────────────────────
router.post("/signup", validate(signupSchema), signup)
router.post("/login", validate(loginSchema), login)
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword)   //job: send mail with reset(frontend) link to user with token, if mail/user exists
router.post("/reset-password", validate(resetPasswordSchema), resetPassword)   //job: reset password if token is valid, else throw error. 
router.post("/resend-verification", rateLimit({ windowMs: 15 * 60 * 1000, max: 3 }) //3 attempts per 15 minutes
,  resendVerificationEmail) 
router.get("/verify-email", verifyEmail)
router.post("/refresh-token", refreshToken)
router.post("/logout", logout)

// route to exchange OauthCode with Access code. 
// frontend calls this route, to exchangeOauth code with AccessCode from redis. 
// bit more safe, coz front end now gets AccessCode in json. 
router.post("/exchange-code", exchangeCode)     //unecessary now



// ─── Google OAuth ─────────────────────────────────────────────────────────────
//note we don't need google Oauth routes yet because i have not registed with Google console and don't have right env vars
//to use, uncomment the two routes below, and uncomment config/passport.ts import in app.ts along with its initialization in there.

import { googleAuth, googleAuthCallback } from "./auth.controller"

//to understand how this works exactly, start by reading comments at googleAuth controller, just below :)

// route for login
router.get("/google", googleAuth)  //controller deals with it  //uncomment


//deals with situations where no user passed in(no email or banned probably), so redirects to frontend login page with right error
//deals with situations where user passed in, redirect to a frontend url with Oauth code in url params(30s expiry).
router.get("/google/callback", googleAuthCallback)   // uncomment, if you need it only to work for the web app                                  


// router.get("/google/callback", (req, res, next) => {      //if you need it to work for both the web and mobile app
//   const state = req.query.state as string
//   if (state === "mobile") {
//     return googleMobileCallback(req, res, next)  //goes to a different callback controller incase of mobile 
//   }
//   return googleAuthCallback(req, res, next)
// })



export default router

