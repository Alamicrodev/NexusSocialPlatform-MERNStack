import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { IUserAuth } from "../types/express.d"
import ApiError from "../utils/apiError"
import asyncWrapper from "../utils/asyncWrapper"


// This middleware checks if JWT is attached to the request, authenticates it and attaches the user to the request object.
// also includes a second optional authentication middleware function. 

export const verifyJWT = asyncWrapper(async (req: Request, _res: Response, next: NextFunction) => {
  // get token from Authorization header
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "No token provided")   //caught by asyncwrapper and sent to error handling middlware
  }

  const token = authHeader.split(" ")[1]

  // verify token
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET as string
  ) as IUserAuth

  // attach user to request
  req.user = decoded

  next()
})

//Authenticates the user and attaches to req > but if there is no auth header or header is incorrect, we do throw error or block the user. 
//This is for pages, where auth is optional, but may need auth information like profile page.
export const verifyJWTOptional = asyncWrapper(async (req: Request, _res: Response, next: NextFunction) => {
  // get token from Authorization header
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next()
  }

  const token = authHeader!.split(" ")[1]

  // verify token, but its optional > even if it fails go on > don't pass to error handling middleware.
  try {
          const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET as string
                ) as IUserAuth

          // attach user to request
          req.user = decoded
  }
  catch {
       console.log("something happend??")
  }
  
  next()
})


