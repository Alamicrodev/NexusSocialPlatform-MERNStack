import { z } from "zod"

// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

export const signupSchema = z.object({     //schema for signup 
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),
  email: z.email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character"),
  confirmPassword: z.string(),
  referredBy: z.string().optional(),     //username of referrer
}).refine(data => data.password === data.confirmPassword, {    //refine allows us to add a custom validation with a function, that returns true or false
  message: "Passwords do not match",                           //second argument is an object {msg(incase of failure), }
  path: ["confirmPassword"],
})

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z
    .string()
    .min(1, "Password is required"),
})

export const forgotPasswordSchema = z.object({
  email: z.email("Invalid email address"),
})

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character"),
  confirmPassword: z.string(),
  token: z.string(), //token is required to reset password, it will be sent in the email link, and front-end will send it back to backend when user submits new password.
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})


// infer types from schemas
export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
 
