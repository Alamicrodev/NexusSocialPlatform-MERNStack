import { IUser, Permission } from "./models.types"


export interface IUserAuth {
  _id: string
  username: string
  email: string
  role: "user" | "moderator" | "admin" 
  permissions: Permission[]
}


// Express has a Request type which is the type of every req obj in a controller.
// that type has properties like body, params, query and headers but not 'user'. 
// we will attach user in the authentication middleware, so we need req type to have a user property.
// otherwise typescript will cry like it always does, so we attach a dumbed down version of user type.
// augments Express's Request type so req.user is typed everywhere

declare global {
  namespace Express {
    interface User extends IUserAuth {}  // auth/passport,js uses Express.User hence by extending the default Express.user from our custom IUserAuth {} we prevent future problems and make them compatible.
    interface Request {
      user?: IUserAuth    // user may also be undefined 
      isMobile?: boolean  // uncomment when adding mobile support (we want backend to entertain requests coming from a mobile app)
    }
  }
}

