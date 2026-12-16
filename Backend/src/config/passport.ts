// npm install passport passport-google-oauth20
// npm install -D @types/passport @types/passport-google-oauth20
import passport from "passport"
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import User from "../models/User.model"
import { generateAccessToken, generateRefreshToken } from "../utils/generateTokens"

// This file help us configure login with google functionality. 

//to understand all of this workflow start from the auth routes page. 
//scroll to Google OAuth routes there, and check the base login url("/google") and see its controller(all the explanation is there).  


passport.use(
  new GoogleStrategy(               //new GoogleStrategy(configurationData, verifyCallbackFunction)?   verifyCallback is kind of like a middleware that runs on the callbackURL
    {
      clientID: process.env.GOOGLE_CLIENT_ID as string,             //For TS, any envvar is of 'string | undefined' type  
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,     //we say assume that it is string, otherwise code below will throw errors(can't work with undefined type)
      // URL resolves the callback path cleanly if SERVER_URL ends with a slash.
      callbackURL: new URL("/api/v1/auth/google/callback", process.env.SERVER_URL || "http://localhost:5000").toString(),  //Google then sends the user data back to this callback URL once a resp is recieved
      // This URL must be registered in your Google Cloud Console. Google will only redirect to approved callback URLs.
    }, 
    
      //route for callback from login (once code is verified) [what code? go read explanation in callback controller page]  
      //verifyCallbackFunction 
      //This function runs when passport.authenticate() is called in the callbackURL router and passport has verified code and extracted profile. It is sort of a middleware that runs before the controller is run for callbackURL.
      //If there's trouble understanding, open the auth.routes.ts and see the callbackURLrouter and read above line again. 
      //Its purpose is simple: decide whether authentication should succeed or fail and pass on the result to controller.
    async (_accessToken, _refreshToken, profile, done): Promise<void> => {
            //passport gets us an OAuth accessToken and refreshToken from google using passport-google-oauth20 module.
            //we don't use them, we create ur own tokens using jwt here.  
            //not using a passed in argument often makes TS give a warning or error depending on tsconfig.json config.
            // _ tells typescript, I know this argument exists. I'm intentionally ignoring it(not using it).

        try {
        const email = profile.emails?.[0].value    //profile is recieved from google
        const profilePicture = profile.photos?.[0].value

        if (!email) {

          //done is somewhat like next in usual middlewares.
          return done(null, false, {message: "no email found" })   //done(error, user, info)  
          // the error(null) here is for any system error like db not working, any exception happening, or authentication process failure. 
          // Process itself was a success but we are not passing user obj because, there was no email. 
        }

        // check if user already exists
        let user = await User.findOne({ email })

        if (user) {
          // user exists — check if banned
          if (user.isBanned) {
            
            return done(null, false, { message: "Your account has been banned" })  
            // Process itself was a success but we are not passing user obj because the user with this email has been banned.
          }

           // if they're logging in with Google, verify them automatically
          if (!user.isVerified) {   //if not verified 
                user.isVerified = true
                await user.save()
            }
           
            //if the user with this email already exists, we simply let them login with google, without password. 
            //you may want to block them here or whatever you want.
        } else {
          // create new user
          user = await User.create({
            email,
            username: `${profile.displayName.replace(/\s+/g, "").toLowerCase()}_${Math.random().toString(36).slice(2, 7)}`,
            profilePicture: profilePicture || "",
            isVerified: true,   // Google accounts are already verified
            password: undefined,   //we are not creating a password for this user yet
          })
        }

        // generate user 
        const payload = {
          _id: user._id.toString(),
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
        }

        // we have moved this workflow to the controller 
        // const accessToken = generateAccessToken(payload)    //from utils/generateTokens.ts
        // const refreshToken = generateRefreshToken(payload)  //from utils/generateTokens.ts 
        // user.refreshTokens.push(refreshToken)
        // await user.save()

        return done(null, payload)        //done(error, user, info) info message isn't needed,  coz we have passed on the user. 
      } catch (err) {
        return done(err as Error, undefined) //here it does not go to callback controller instead it goes to error handling middleware. 
      }
    }
  )
)

//now on to the controller at the callbackLink. 

export default passport  