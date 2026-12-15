import { Request, Response, NextFunction } from "express"
import { z, ZodError } from "zod"
import ApiError from "../utils/apiError"

//We will use this middleware to validate any input coming in with the help of zod library and strip away any extra input coming in.  
//we will only use this middleware in situations where we need to validate the values coming in like signUp/ login/ forgotPassword/ resetPassword etc. 
// not just that we will validate requests from any module: posts, comments users etc. 
//we have already defined the zod schemas in modules/auth.validation.ts 

const validate = (schema: z.ZodType) => {  //function that intakes some zod schema to validate upon 
  return async (req: Request, _res: Response, next: NextFunction) => {   
    try {
      req.body = await schema.parseAsync(req.body)   //the built in method parses the req body and validates it, also by default it strips any extra keys that are not part of schema.
      next()
    } catch (err) {
      if (err instanceof ZodError) {               
        // format zod errors into readable messages
        // err.issues is basically a list of err messages of all validations that didn't pass.
        const messages = err.issues.map(e => e.message).join(", ")
        next(new ApiError(400, messages))         //passing it to the error handler middleware.
      } else {
        next(err)    
      }
    }
  }
}

export default validate