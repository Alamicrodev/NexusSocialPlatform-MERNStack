import { z } from "zod"

// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

export const createReportSchema = z.object({
  type: z.enum(["post", "comment", "account", "blog"], { message: "Invalid report type" }),
  post: z.string().optional(),
  comment: z.string().optional(),
  account: z.string().optional(),
  blog: z.string().optional(), 
  reason: z.string()
    .min(1, { message: "Reason is required" })
    .max(500, { message: "Reason must be at most 500 characters" }),
}).refine(data => {
  // must have the relevant id based on type
  if (data.type === "post" && !data.post) return false
  if (data.type === "comment" && !data.comment && (!data.post || !data.blog)) return false
  if (data.type === "account" && !data.account) return false
  if (data.type === "blog" && !data.blog) return false
  return true
}, {
  message: "Must provide the relevant id for the report type",
})

export const updateReportStatusSchema = z.object({
  status: z.enum(["reviewing", "resolved", "dismissed"], { message: "Invalid status" }),
  adminMsg: z.string().optional(),
})

export type CreateReportInput = z.infer<typeof createReportSchema>
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>