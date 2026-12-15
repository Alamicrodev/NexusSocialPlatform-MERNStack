import { Request, Response, NextFunction } from "express"
import { StatusCodes } from "http-status-codes"
import ApiError from "../utils/apiError"
import multer from "multer"

//async wrapper, catches the error and sends it here :) 

const errorHandlerMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
   //incase of multer errors (while uploading file)
   if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        statusCode: 400,
        message: 'File is too large. Please upload a smaller file.',
      })
    }
    // handle other multer error codes if relevant, e.g. LIMIT_UNEXPECTED_FILE
    return res.status(400).json({ statusCode: 400, message: err.message })
  }


  // if it's our own ApiError, use its statusCode and message
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message: err.message,
      code: err.code
    })
  }

  // if it's a DB(mongoose) validation error
  if (err.name === "ValidationError") {
    return res.status(StatusCodes.BAD_REQUEST).json({
      statusCode: StatusCodes.BAD_REQUEST,
      message: err.message,
    })
  }

  // if it's a DB(mongoose) duplicate key error (e.g. email already exists)
  if ((err as any).code === 11000) {
    return res.status(StatusCodes.CONFLICT).json({
      statusCode: StatusCodes.CONFLICT,
      message: "Duplicate value entered for a unique field",
    })
  }

  // if it's a DB(mongoose) cast error (invalid ObjectId)
  if (err.name === "CastError") {
  return res.status(StatusCodes.BAD_REQUEST).json({
    statusCode: StatusCodes.BAD_REQUEST,
    message: `Invalid id: ${(err as any).value}`,
  })
  }

  // if it's a JWT error
  if (err.name === "JsonWebTokenError") {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      statusCode: StatusCodes.UNAUTHORIZED,
      message: "Invalid token",
    })
  }

  if (err.name === "TokenExpiredError") {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      statusCode: StatusCodes.UNAUTHORIZED,
      message: "Token expired",
    })
  }

  // anything else is an unexpected server error
  console.error(err)
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
    message: "Something went wrong, please try again later",
  })
}


export default errorHandlerMiddleware