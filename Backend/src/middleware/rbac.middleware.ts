import { Request, Response, NextFunction } from "express"
import ApiError from "../utils/apiError"

// types for TS
type Role = "user" | "moderator" | "admin"
type Permission =
  | "blog:write"         // write blog post
  | "comment:media"      // can post images/gifs in comments
  | "post:story"         // future
  | "go:live"            // future
  | "create:poll"        // future  



// returns a middleware function that checks if user has required role
const requireRole = (...roles: Role[]) => {     //...roles stores all the passed in arguments: requireRole("admin", "moderator"); in a single array roles = ["admin", "moderator"]. 
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, "Not authenticated")  // Express catches this automatically to pass to error handler, since its a syncronous function, we don't need async wrapper here.
    }

    if (!roles.includes(req.user.role)) {                    //if the allowed roles are not included in allowed roles list, we throw an error. 
      throw new ApiError(403, "Not authorized to access this route") 
    }

    next()   
  }
}


// checks if user has required permissions, in a similar manner as above
const requirePermission = (...permissions: Permission[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, "Not authenticated")        // Express catches this automatically to pass to errorHandler, since its a syncronous function, we don't need async wrapper here.
    }

    const hasPermission = permissions.every(permission =>     //every element of array passes the condition defined in callback function
      req.user!.permissions.includes(permission)              //req.user! trust me its not null, bcz in types/express.d.ts we attach a user type to the req(user?: IUserAuth), making the user also possibly undefined.  
    )

    if (!hasPermission) {
      throw new ApiError(403, "You don't have permission to perform this action")  // Express catches this automatically to pass to error handler, since its a syncronous function, we don't need async wrapper here.
    }

    next()
  }
}


// ideal one 
//checks if user has the role (admin, mod), if not then checks permission. 
const requireRoleOrPermission = (roles: Role[], permissions: Permission[]) => {
  const checkRole = requireRole(...roles)
  const checkPermission = requirePermission(...permissions)

  return (req: Request, res: Response, next: NextFunction) => {
    // 1. Role bypass: if the role check passes, we're done
    try {
      checkRole(req, res, () => {})   // dummy next, we only care whether it throws error
      return next()
    } catch {
      // role didn't match, fall through to the permission check
    }

    // 2. Fallback: permission check (throws 401/403 itself if it fails)
    checkPermission(req, res, next)
  }
}


// later this will be used as in routes(just an example): 
// router.delete(
//   "/users/:id",
//   authenticate,
//   requireRole("admin"),
//   deleteUser
// )



export {requireRole, requirePermission, requireRoleOrPermission} 



// this is a cleaner long term code that you might need if your middleware needs async checking eg grabbing user from db and then checking(we aren't actually doing that here, its just a version that supports it). 
// leave it for now, 

// // Layer 1: pure checks (not middleware, reusable anywhere)
// const hasRole = (user: IUserAuth, roles: Role[]) => roles.includes(user.role)
// const hasAllPermissions = (user: IUserAuth, perms: Permission[]) =>
//   perms.every(p => user.permissions.includes(p))

// // Layer 2: middleware built from them
// const requireRole = (...roles: Role[]) => (req: Request, _res: Response, next: NextFunction) => {
//   if (!req.user) throw new ApiError(401, "Not authenticated")
//   if (!hasRole(req.user, roles)) throw new ApiError(403, "Not authorized to access this route")
//   next()
// }

// const requirePermission = (...permissions: Permission[]) => (req: Request, _res: Response, next: NextFunction) => {
//   if (!req.user) throw new ApiError(401, "Not authenticated")
//   if (!hasAllPermissions(req.user, permissions)) throw new ApiError(403, "You don't have permission to perform this action")
//   next()
// }

// const requireRoleOrPermission = (roles: Role[], permissions: Permission[]) =>
//   (req: Request, _res: Response, next: NextFunction) => {
//     if (!req.user) throw new ApiError(401, "Not authenticated")
//     if (hasRole(req.user, roles) || hasAllPermissions(req.user, permissions)) return next()
//     throw new ApiError(403, "Not authorized")
//   }