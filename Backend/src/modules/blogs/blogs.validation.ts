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

export const createBlogSchema = z.object({
  title: z.string()
    .min(1, { message: "Title is required" })
    .max(200, { message: "Title must be at most 200 characters" }),
  content: z.string().min(1, { message: "Content is required" }),
  excerpt: z.string()
    .min(1, { message: "Excerpt is required" })
    .max(500, { message: "Excerpt must be at most 500 characters" }),
  tags: parseJsonField(z.array(z.string()).max(10, { message: "You can add at most 10 tags" })).optional(),
  status: z.enum(["draft", "published"]).optional(),    //can't archive something that does not exist 
})

export const updateBlogSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  tags: parseJsonField(z.array(z.string()).max(10)).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),  //its optional because by default we save it in drafts.
})


// create types through zod which we will later use in blogs.service.ts to give types to input.  
export type CreateBlogInput = z.infer<typeof createBlogSchema>
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>