
import { Request, Response, NextFunction } from "express"

// detects if request is coming from a mobile app
// mobile apps should send header: x-client-type: mobile

const detectClient = (req: Request, _res: Response, next: NextFunction): void => {
  req.isMobile = req.headers["x-client-type"] === "mobile"   //becomes true if resolves to true
  next()
}

export default detectClient