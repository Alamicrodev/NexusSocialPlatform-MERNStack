//async wrapper 
//wraps arround any async controller function 
//this way we don't have to write try catch for every controller.


import { Request, Response, NextFunction } from "express"

type AsyncController = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>

const asyncWrapper = (fn: AsyncController) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
          await fn(req, res, next)
    }
    catch (err) {
          next(err)
    }
    // catches any thrown error and passes to error handler
  }
}

export default asyncWrapper