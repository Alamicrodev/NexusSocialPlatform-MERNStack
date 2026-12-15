import { Request, Response } from "express"
import { StatusCodes } from "http-status-codes"

const notFoundMiddleware = (_req: Request, res: Response) => {
  res.status(StatusCodes.NOT_FOUND).json({
    statusCode: StatusCodes.NOT_FOUND,
    message: `Route ${_req.method} ${_req.path} not found`,
  })
}

export default notFoundMiddleware



