import { Request, Response, NextFunction } from "express"
import { IUserAuth } from "../../types/express"
import passport from "../../config/passport"  //from config 
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import User from "../../models/User.model"
import { generateAccessToken, generateRefreshToken } from "../../utils/generateTokens"
import { getRedisClient } from "../../config/redis"
import crypto from "crypto"
import {
  signupService,
  verifyEmailService,
  loginService,
  refreshTokenService,
  logoutService,
  forgotPasswordService,
  resetPasswordService,
  resendVerificationEmailService,
} from "./auth.service"
import ApiError from "../../utils/apiError"
import { IUser } from "../../types/models.types"
import { UserInfo } from "os"
import { buildFrontendUrl } from "../../utils/appUrls"
const requireRedisClient = () => {
  const client = getRedisClient()
  if (!client) {
    throw new ApiError(503, "Redis is unavailable; this code exchange requires REDIS_URL to be configured.")
  }
  return client
}

const isProduction = process.env.NODE_ENV === "production"

const getRefreshTokenCookieOptions = (_req: Request) => ({
  httpOnly: true,
  // TLS often terminates at a reverse proxy, so req.secure can be false even
  // when the browser uses HTTPS. Set cross-site cookie attributes by env.
  secure: isProduction,
  sameSite: isProduction ? "none" as const : "lax" as const,
  path: "/",
  maxAge: 30 * 24 * 60 * 60 * 1000
})


// ─── Signup ───────────────────────────────────────────────────────────────────
export const signup = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await signupService(req.body)

  //frontend receives this and navigate to verify-email page with email passed in. 
  res.status(201).json(new ApiResponse(201, "signup_success", {
    email: result.email,
  }))
})


// ─── Resend Verification Email ────────────────────────────────────────────────
export const resendVerificationEmail = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  //from verify-email page user can resend Verification Email
  const { email } = req.body
  const result = await resendVerificationEmailService(email)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})


// ─── Verify Email ─────────────────────────────────────────────────────────────
export const verifyEmail = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  //This is a backend link clicked from an email, front-end has no control here. 
  //So, we just can't send a JSON, or browser will just show json. We have to redirect to front-end with error-code, some msg to show or a password/access-token less login code. 
  const { token } = req.query as { token: string }
   
  // no token in URL
  if (!token) {
    return res.redirect(buildFrontendUrl("/verify-email/failed", { error: "invalid_token" }))  //frontend link
  }

  try {
    const result = await verifyEmailService(token)

    // set refresh token in httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, getRefreshTokenCookieOptions(req))

    
    // note: storing AccessToken in redis, and redirecting to frontend with oauth code to get accesstoken (exchange) method was unnecesary.
    // since we have already stored refresh token, we can simply redirect to home page, and it will get new accessToken using refresh token. 
        
    // // create Oauth code and store it in redis so we can get accessToken with it. 
    // const oauthCode = crypto.randomBytes(32).toString("hex")
    // await redisClient.setEx(
    //   `verify:${oauthCode}`,
    //   30,
    //   JSON.stringify({
    //     accessToken: result.accessToken,
    //     refreshToken: undefined,
    //   }))

    // // front end uses this temp 30s code to get the accessToken using auth/exchange-code, store it and then navigate to home.
    // return res.redirect(
    // `${process.env.CLIENT_URL}/verify-email/success?code=${oauthCode}`) //frontend link

    return res.redirect(buildFrontendUrl("/", { verified: "true" }))
    // the home page simply calls /refresh-token to get new access token and authenticates the user. 
    // with verified=true message to show that email verification successful. 


  }
  catch (err) {
    
    // instead of throwing, redirect with error
    if (err instanceof ApiError) {
      return res.redirect(
        buildFrontendUrl("/verify-email/failed", { error: "invalid_token" })
      )
    }

    return res.redirect(
      buildFrontendUrl("/verify-email/failed", { error: "server_error" })
    )
  }
  })



// ─── Login ────────────────────────────────────────────────────────────────────
export const login = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await loginService(req.body)
  
     // If the client is a mobile app 
      if (req.isMobile) {
        res.status(200).json(new ApiResponse(200, "Login successful", {
          accessToken: result.accessToken,          
          refreshToken: result.refreshToken,     //mobile apps can't store refresh token in cookies    
          user: result.user,
        }))
        return    //stops right here if the client is a mobile app 
      }

    // set refresh token in httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, getRefreshTokenCookieOptions(req))
    // send access token and user info in json response
    res.status(200).json(new ApiResponse(200, "Login successful", {
      accessToken: result.accessToken,
      user: result.user,
  }))

  //note: front-end may recieve an error in response from this "unverified" and then will auto navigate user to verify-email page. 
})


// ─── Refresh Token ────────────────────────────────────────────────────────────
// accessToken -> 15m only (stored in redux/stateManagement) sent every request
// refreshToken -> 30d (stored in http cookie) sent to request new accessToken 
// this is esentially, to get a new accessToken and also refresh existing refreshToken(extends 30d expiry on it, so active users never get logged out)
export const refreshToken = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  // Reads refresh token from cookies or from authorization header(if client is mobile)
  const token = req.isMobile
    ? req.headers["x-refresh-token"] as string
    : req.cookies.refreshToken
 
  if (!token) {
    throw new ApiError(401, "No refresh token provided")
  } 

  const result = await refreshTokenService(token)

  // If the client is a mobile app 
  if (req.isMobile) {
    res.status(200).json(new ApiResponse(200, "Token Refreshed", {
      accessToken: result.accessToken,          
      refreshToken: result.refreshToken,     //mobile apps can't store refresh token in cookies    
      user: result.user,
    }))
    return    //stops right here if the client is a mobile app 
  }

  // set new refresh token cookie
  res.cookie("refreshToken", result.refreshToken, getRefreshTokenCookieOptions(req))
  // send new access token 
  res.status(200).json(new ApiResponse(200, "Token Refreshed", {
    accessToken: result.accessToken,
    user: result.user,     // frontend updates Reduxtoolkit  with fresh data
  }))
})



// ─── Logout ───────────────────────────────────────────────────────────────────
export const logout = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
   // Reads refresh token from cookies of from authorization header(if client is mobile)
  const token = req.isMobile
    ? req.body.refreshToken
    : req.cookies.refreshToken
  
  await logoutService(token)
  
  if (!req.isMobile){ 
    res.clearCookie("refreshToken", getRefreshTokenCookieOptions(req))
  }

  //the acccessToken is cleared from memory by frontend itself.
  res.status(200).json(new ApiResponse(200, "Logged out successfully", {}))
})


// ─── Forgot Password ──────────────────────────────────────────────────────────
export const forgotPassword = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body
  const result = await forgotPasswordService(email)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

//_______________ Something which seems lame __________________________________
// I have no idea why i wrote this code and what was the purpose of this, it seems like its purpose was to redirect the user to the
// frontend reset password page with the token in the query params, but that is not needed because the front-end already has the token when it calls the reset password API. 
// the front-end will get the link in its email itself  

// export const resetPassword = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
//   //This is a backend link clicked from an email, front-end has no control here. 
//   //So, we just can't send a JSON, or browser will just show json. We have to redirect to a front-end url with either error-code. message or temp 30s Oauth login code. 
//   const { token } = req.query as { token: string }   

//   console.log("reset password token:", token);
//   //no token in URL
//   if (!token) {
//     return res.redirect(`${process.env.CLIENT_URL}/login?error=invalid_reset_token`)
//   }

//    const user = await User.findOne({
//     passwordResetToken: token,
//     passwordResetExpires: { $gt: new Date() },
//   })

//   if (!user) {
//     return res.redirect(`${process.env.CLIENT_URL}/login?error=invalid_reset_token`)
//   }
   
//   // incase valid — send to frontend reset form with token
//   return res.redirect(`${process.env.CLIENT_URL}/reset-password/new?token=${token}`)
// })


// ─── Reset Password ───────────────────────────────────────────────────────────
// post handler from reset password form
export const resetPassword = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  //this link is called from the front-end: in control 
  console.log(req.body); 
  const { token, password } = req.body


  const result = await resetPasswordService(token, password)

  res.status(200).json(new ApiResponse(200, result.message, {}))
  //from this json response front-end can give them the login link to login with new pass 
})



// Uncomment this multi line comment, it closes in the end, to unlock Google OAuth for your poject, also uncomment import for passport.ts above

// ─── Google OAuth ─────────────────────────────────────────────────────────────
// Step 1: Controller for login. 
// Makes the front-end redirect to the google login and permissions page:
// by sending a redirect url to front-end like this: 
// https://accounts.google.com/o/oauth2/v2/auth?
// client_id=XYZ      (from passport.ts)
//&redirect_uri=https://yourapi.com/auth/google/callback  (callback link we handle in routes)
//&scope=profile email   (we pass in scope below)
//&response_type=code    
//&state=RANDOM
// Google then redirects to /auth/google/callback?code=ABC123&state=XYZ  (which is another route we handle, scroll down to read step 2)
export const googleAuth = passport.authenticate("google",  //Passport supports multiple login methods: google, github, local, facebook, by google we are telling passport to use GoogleStrategy 
{       
  scope: ["profile", "email"],     //permission we're requesting from Google, basic profile(displayname, profilePictures, id) and email only. 
  session: false,   
  state: "web"     
})  

// mobile
export const googleMobileAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
  session: false,
  state: "mobile",  // different state
})



  // ─── Step 2: handle Google callback ──────────────────────────────────────────
  // Google redirects back like this:
  // GET /auth/google/callback?code=ABC123&state=XYZ   
  // Then passport.authenticate(backend), takes this code(30s expiry) and along with clientID,ClientSecret and callbackURL(given in config/passport.ts) sends a request to google(server-to-server), to verify the code that it recieved.
  // Google verifies the code(making sure its from same clientID, and callbackURL is same and registered), and sends back res with: accessToken, refreshToken, id_token, expires_in  
  // id token is a JWT token with encoded user profile(gmail) data.  
  // passport opens JWT token(verifying google signature), and extracts profile. [Passport downloads Google’s public keys (JWKS) to verify signature]
    
  // For Step 3: go to passport.ts to see the middleware(sort of) which handles this response recieved(with extracted profile data): It is verifyCallbackFunction(accessToken, refreshToken, profile)
  // Finally for Step 4: this controller below handles the payload recieved from that middleware. 
  
//we can't really send a json response here, because here the fronend has no control because it had gone to google page, now it is coming back to another backend link.  
export const googleAuthCallback = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate(         
    "google",                    //ignore all this part, it handles step 2 which I explain above, step 4 is handled below :)
    { session: false },
    //real controller is this, deals with the output received from that middleware. 
    async (err: Error | null, user: IUserAuth | false, info: { message: string } | undefined) => {  
      try {
        // unexpected server error
        if (err) {
          return res.redirect(
            buildFrontendUrl("/login", { error: "server_error" })   //redirect to frontend login page with error
          )
        }

        // authentication failed — use info.message to tell frontend why
        if (!user) {
          const reason = info?.message || "oauth_failed"
          return res.redirect(
            buildFrontendUrl("/login", { error: reason }) //redirect to frontend login page with error
          )
        }

        // success — find user in DB to get refreshTokens array
        const dbUser = await User.findById(user._id)
        if (!dbUser) {       //if user does not exist
          return res.redirect(
            buildFrontendUrl("/login", { error: "user_not_found" }) //redirect to frontend login with error
          )
        }

        const redisClient = requireRedisClient()

        // generate tokens
        const accessToken = generateAccessToken(user)            //from utils/generateTokens.ts
        const refreshToken = generateRefreshToken(user)          //from utils/generateTokens.ts

        // save refresh token in db
        dbUser.refreshTokens.push(refreshToken)
        await dbUser.save()

        // set refresh token in httpOnly cookie
        res.cookie("refreshToken", refreshToken, getRefreshTokenCookieOptions(req))

        // note: storing AccessToken in redis, and redirecting to frontend with oauth code to get accesstoken (exchange) method was unnecesary.
        // since we have already stored refresh token, we can simply redirect to home page, and it will get new accessToken using refresh token. 
        
        // // we can't just send a json response in a redirect (can't send access token that way)
        // // in googleAuthCallback after generating tokens
        //  const oauthCode = crypto.randomBytes(32).toString("hex")
        // // store accessToken in Redis with 30 second expiry
        // await redisClient.setEx(
        //     `oauth:${oauthCode}`,
        //     30,
        //     JSON.stringify({ accessToken, refreshToken: undefined })
        //     // refreshToken already set in cookie, don't expose it here
        //     )

        // // redirect to frontend with Oauth code 
        // // we will use this Oauth code to get accessToken from redis 
        // return res.redirect(
        //   `${process.env.CLIENT_URL}/oauth/callback?code=${oauthCode}` //navigates to frontend page with a code, that it can then use to retrieve AccessToken from backend. 
        //   // this is a client url that takes the oauthCode and uses it to get accessToken using /exchange-code
        //   // once recieved it logs in and navigates to the home page :) 

         
        return res.redirect(buildFrontendUrl("/"))  // just go home
        // home will simply be able to user refresh token to get a new access token and auth user :)

      } catch (error) {
        return res.redirect(
          buildFrontendUrl("/login", { error: "server_error" })      //navigates to the fronend login page with error
        )
      }
    }
  )(req, res, next)  // ← immediately invoke the middleware passport.authenticate returns
}


// ─── Step 2(incase of mobile): handle Google callback for Mobiles ──────────────────────────────────────────
export const googleMobileCallback = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate(
    "google",
    { session: false },
    async (err : Error | null, user : IUserAuth | false, info : {message: string} | undefined) => {
      // same logic as web callback
       try {
        //  unexpected server error
        if (err) {
          return res.redirect(
            `${process.env.MOBILE_DEEP_LINK_SCHEME}://login?error=server_error`   //redirect to frontend login page with error (of mobile app)
          )
        }

        // authentication failed — use info.message to tell frontend why
        if (!user) {
          const reason = info?.message || "oauth_failed"
          return res.redirect(
            `${process.env.MOBILE_DEEP_LINK_SCHEME}://login?error=${reason}`      //redirect to frontend login page with error (of mobile app)
          )
        }

        // success — find user in DB to get refreshTokens array
        const dbUser = await User.findById(user._id) 
        if (!dbUser) {       //if user does not exist
          return res.redirect(
            `${process.env.MOBILE_DEEP_LINK_SCHEME}://login?error=user_not_found`     //redirect to frontend login with error (of mobile app)
          )
        }

        const redisClient = requireRedisClient()

        // generate tokens
        const accessToken = generateAccessToken(user)            //from utils/generateTokens.ts
        const refreshToken = generateRefreshToken(user)          //from utils/generateTokens.ts

        // save refresh token in db
        dbUser.refreshTokens.push(refreshToken)
        await dbUser.save()

        // we can't just send a json response in a redirect (can't send access token that way)
        // in googleAuthCallback after generating tokens
         const oauthCode = crypto.randomBytes(32).toString("hex")
        // store accessToken in Redis with 30 second expiry
        await redisClient.setEx(
            `oauth:${oauthCode}`,
            30,
            JSON.stringify({ accessToken, refreshToken})
            // refreshToken too we put in redis because mobile 
            )


        // redirect to myApp with Oauth code 
        // we will use this Oauth code to get accessToken and refreshToken from redis 
        
          return res.redirect(
              `${process.env.MOBILE_DEEP_LINK_SCHEME}://oauth/callback?code=${oauthCode}`   //navigates to mobile app with a Oauthcode.
            ) 
          // this is a client url that takes the oauthCode and uses it to get accessToken using /exchange-code
          // once recieved it logs in and navigates to the home page :) 
        
      } catch (error) {
        return res.redirect(
          `${process.env.MOBILE_DEEP_LINK_SCHEME}://login?error=server_error`      //navigates to the fronend login page with error
        )
      }

    }
  )(req, res, next)
}
  
// End of multi line comment for Google OAuth


// Exchange Oauth/Emailverify code for Access Code
export const exchangeCode = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { code } = req.body
  

  if (!code) {
    throw new ApiError(400, "No code provided")
  }

  // get token from Redis
  const redisClient = requireRedisClient()
  const data = await redisClient.get(`oauth:${code}`) || await redisClient.get(`verify:${code}`) 

  if (!data) {
    throw new ApiError(400, "Invalid or expired code")
  }

  // delete immediately — one time use
  await redisClient.del(`oauth:${code}`)
  await redisClient.del(`verify:${code}`)

  const payload = JSON.parse(data) //because we got data in string form.

  res.status(200).json(new ApiResponse(200, "Token exchanged",  payload))
})
