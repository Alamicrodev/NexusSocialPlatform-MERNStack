import { z } from "zod"
import { Permission } from "../../types/models.types"

//validations for the incoming reqs using zod for the admin module 
// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

export const banUserSchema = z.object({
  reason: z.string().min(1, { message: "Ban reason is required" }),
})

export const updateUserRoleSchema = z.object({
  role: z.enum(["user", "moderator", "admin"], { message: "Invalid role" }),
})

export const updateUserPermissionsSchema = z.object({
  permissions: z.array(z.string()),
})

export const sendEmailSchema = z.object({
  subject: z.string().min(1, { message: "Subject is required" }),
  html: z.string().min(1, { message: "Email body is required" }),
  userIds: z.array(z.string()).optional(),  // if empty → send to all users
})

export type BanUserInput = z.infer<typeof banUserSchema>
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>
export type UpdateUserPermissionsInput = z.infer<typeof updateUserPermissionsSchema>
export type SendEmailInput = z.infer<typeof sendEmailSchema>