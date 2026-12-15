import { z } from "zod"

// This file is doing two jobs:
// Runtime validation (checking user input is valid) by creating a schema for that input. 
// TypeScript type generation (creating types automatically from those validations)
// both are being done with zod library, which lets us define those rules: 

const locationSchema = z.preprocess((val) => {  //check if what we get is string, if so convert that to object then validate.
  if (typeof val === 'string') {
    try {
      return JSON.parse(val)
    } catch {
      return val // let the object schema below reject it with a clear error
    }
  }
  return val
}, z.object({
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
}))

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


export const createPostSchema = z.object({
  text: z.string().max(2000, { message: "Post text must be at most 2000 characters" }).optional(),
  tags: parseJsonField(z.array(z.string()).max(5, { message: "You can add at most 5 tags" })).optional(),
  location: locationSchema.optional(),
  taggedUsers: parseJsonField(z.array(z.string()).max(20, { message: "You can tag at most 20 users" })).optional(),
}).refine(data => data.text || true, {
  // media validation happens in controller since it comes from multer not body
  message: "Post must have either text or media",
})

export const updatePostSchema = z.object({
  text: z.string().max(2000, { message: "Post text must be at most 2000 characters" }).optional(),
  tags: parseJsonField(z.array(z.string()).max(5, { message: "You can add at most 5 tags" })).optional(),
  location: z.union([locationSchema, z.null()]).optional(),
  taggedUsers: parseJsonField(z.array(z.string()).max(20, { message: "You can tag at most 20 users" })).optional(),
})


// types created from zod schema
export type CreatePostInput = z.infer<typeof createPostSchema>
export type UpdatePostInput = z.infer<typeof updatePostSchema>