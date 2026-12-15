import jwt from "jsonwebtoken"
import { IUserAuth } from "../types/express.d"

//generates AccessToken and Referesh token, intakes IUserAuth. 


export const generateAccessToken = (payload: IUserAuth): string => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET as string,
    { expiresIn: "15m" }
  )
}

export const generateRefreshToken = (payload: {_id: string}): string => {
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: "30d" }
  )
}