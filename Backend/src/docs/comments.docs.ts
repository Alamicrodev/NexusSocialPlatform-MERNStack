import { registry } from "../config/swagger"
import { z } from "zod"
import { createCommentSchema, updateCommentSchema } from "../modules/comments/comments.validation"


//registers comments module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.js), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const commentSchema = z.object({
  _id: z.string(),
  author: z.object({
    _id: z.string(),
    username: z.string(),
    profilePicture: z.string(),
  }),
  post: z.string(),
  text: z.string(),
  media: z.object({
    url: z.string(),
    publicId: z.string(),
    type: z.enum(["image", "video", "audio", "document"]),
  }).optional(),
  likes: z.array(z.string()),
  likesCount: z.number(),   
  isLiked: z.boolean(),     
  parent: z.string().optional(),
  replyToUser: z.string().optional(),
  repliesCount: z.number(),
  taggedUsers: z.array(z.string()),
  isEdited: z.boolean(),
  createdAt: z.string(),
})

// ─── Get post comments ────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/comments/post/{postId}",              //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Comments"],
  summary: "Get top level comments for a post with reply previews",
  request: {
    params: z.object({ postId: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Comments fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              comments: z.array(commentSchema.extend({
                repliesCount: z.number(),
              })),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    404: { description: "Post not found" },
  },
})

// ─── Get comment replies ──────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/comments/{commentId}/replies",
  tags: ["Comments"],
  summary: "Get paginated replies for a comment",
  request: {
    params: z.object({ commentId: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Replies fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              comments: z.array(commentSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    400: { description: "Can only get replies for top level comments" },
    404: { description: "Comment not found" },
  },
})

// ─── Create comment ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/comments/post/{postId}",
  tags: ["Comments"],
  summary: "Create a comment on a post",
  security: [bearerAuth],
  request: {
    params: z.object({ postId: z.string() }),
    body: {
      content: {
        "multipart/form-data": {
          schema: createCommentSchema.extend({
               media: z.string().openapi({
                      type: "string",
                      format: "binary",
                      }).optional(),
            // media: z.instanceof(File).optional(),   //openAPI can't understand this zod schema
          }),
        },
      },
    },
  },
  responses: {
    201: {
      description: "Comment created",
      content: {
        "application/json": {
          schema: z.object({ data: z.object({ comment: commentSchema }) }),
        },
      },
    },
    400: { description: "Comment must have text or media" },
    403: { description: "No permission to post media in comments" },
    404: { description: "Post not found" },
  },
})

// ─── Update comment ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/comments/{commentId}",
  tags: ["Comments"],
  summary: "Update comment text",
  security: [bearerAuth],
  request: {
    params: z.object({ commentId: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: updateCommentSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Comment updated" },
    400: { description: "Validation error" },
    403: { description: "Not authorized" },
    404: { description: "Comment not found" },
  },
})

// ─── Delete comment ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/comments/{commentId}",
  tags: ["Comments"],
  summary: "Delete a comment (author, moderator, or admin)",
  security: [bearerAuth],
  request: {
    params: z.object({ commentId: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: z.object({
            reason: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: { description: "Comment deleted" },
    403: { description: "Not authorized" },
    404: { description: "Comment not found" },
  },
})

// ─── Like comment ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/comments/{commentId}/like",
  tags: ["Comments"],
  summary: "Like a comment",
  security: [bearerAuth],
  request: {
    params: z.object({ commentId: z.string() }),
  },
  responses: {
    200: { description: "Comment liked" },
    400: { description: "Already liked this comment" },
    404: { description: "Comment not found" },
  },
})

// ─── Unlike comment ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/comments/{commentId}/like",
  tags: ["Comments"],
  summary: "Unlike a comment",
  security: [bearerAuth],
  request: {
    params: z.object({ commentId: z.string() }),
  },
  responses: {
    200: { description: "Comment unliked" },
    400: { description: "Have not liked this comment" },
    404: { description: "Comment not found" },
  },
})