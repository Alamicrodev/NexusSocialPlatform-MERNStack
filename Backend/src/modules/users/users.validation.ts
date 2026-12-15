import { z } from "zod"

// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

//update bio 
export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters" })
    .max(30, { message: "Username must be at most 30 characters" })
    .regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers and underscores" })
    .optional(),
  bio: z
    .string()
    .max(200, { message: "Bio must be at most 200 characters" })
    .optional(),
})

// updateNotificationsSettings schema:  settings > notifications 
export const updateNotificationSettingsSchema = z.object({
  email: z.boolean(),
  push: z.boolean(),
})

// updatePreferencesSchema: settings > preferences 
export const updatePreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  language: z.string().optional(),
})


// updatePasswordSchema:  settings > security page 
export const updatePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, { message: "Current password is required" }),
  newPassword: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" })
    .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
  confirmNewPassword: z.string(),
}).refine(data => data.newPassword === data.confirmNewPassword, {
  message: "Passwords do not match",
  path: ["confirmNewPassword"],
}).refine(data => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ["newPassword"],
})




//creating types out of the zod schemas 
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>
export type UpdateNotificationSettingsInput = z.infer<typeof updateNotificationSettingsSchema>
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>
