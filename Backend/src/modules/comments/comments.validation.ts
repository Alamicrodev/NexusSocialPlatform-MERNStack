import { z } from "zod"

// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

//this is basically the generic version of the above function, the above one was only for location 
function parseJsonField<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((val) => {
    if (typeof val === 'string') {
      try {                             //intakes any zodschema,                                 
        return JSON.parse(val)          //and returns a function, that preprocesses the value
      } catch {                         //and then validates it with the given schema. 
        return val
      }
    }
    return val
  }, schema)
}

export const createCommentSchema = z.object({
  text: z.string().max(1000, { message: "Comment must be at most 1000 characters" }).optional(),
  taggedUsers: parseJsonField(z.array(z.string()).max(20, { message: "You can tag at most 20 users" })).optional(),
  parent: z.string().optional(),  // if set, this is a reply to another comment
  replyToUser: z.string().optional(),   // id of user being replied to
})

export const updateCommentSchema = z.object({
  text: z.string().max(1000, { message: "Comment must be at most 1000 characters" }),
})

export type CreateCommentInput = z.infer<typeof createCommentSchema>
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>