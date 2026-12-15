import { registry } from "../config/swagger"
import { z } from "zod"
import { createPostSchema, updatePostSchema } from "../modules/posts/posts.validation"

//registers posts module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.js), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const mediaSchema = z.object({
  url: z.string(),
  publicId: z.string(),
  type: z.enum(["image", "video", "audio", "document"]),
  originalName: z.string(),
})

const authorSchema = z.object({
  _id: z.string(),
  username: z.string(),
  profilePicture: z.string(),
})

const taggedUserSchema = z.object({
  _id: z.string(),
  username: z.string(),
  profilePicture: z.string(),
})

const postSchema = z.object({
  _id: z.string(),
  author: authorSchema,
  text: z.string(),
  media: z.array(mediaSchema),
  tags: z.array(z.string()),
  location: z.object({
    name: z.string(),
    lat: z.number(),
    lng: z.number(),
  }).optional(),
  likes: z.array(z.string()),
  likesCount: z.number(),    
  commentsCount: z.number(), 
  isLiked: z.boolean(),     
  taggedUsers: z.array(taggedUserSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
})

const feedResponseSchema = z.object({
  posts: z.array(postSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
})

// ─── Get global feed ──────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/posts/feed/global",                 ////note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Posts"],
  summary: "Get global feed — all posts paginated",
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Global feed fetched",
      content: {
        "application/json": {
          schema: z.object({ data: feedResponseSchema }),
        },
      },
    },
  },
})

// ─── Get personal feed ────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/posts/feed/personal",
  tags: ["Posts"],
  summary: "Get personal feed — posts from followed users",
  security: [bearerAuth],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Personal feed fetched",
      content: {
        "application/json": {
          schema: z.object({ data: feedResponseSchema }),
        },
      },
    },
  },
})

// ─── Get posts by tag ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/posts/tag/{tag}",
  tags: ["Posts"],
  summary: "Get all posts with a specific tag",
  request: {
    params: z.object({ tag: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Posts fetched",
      content: {
        "application/json": {
          schema: z.object({ data: feedResponseSchema }),
        },
      },
    },
  },
})

// ─── Get user posts ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/posts/user/{username}",
  tags: ["Posts"],
  summary: "Get all posts by a specific user",
  request: {
    params: z.object({ username: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "User posts fetched",
      content: {
        "application/json": {
          schema: z.object({ data: feedResponseSchema }),
        },
      },
    },
    404: { description: "User not found" },
  },
})

// ─── Get post ─────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/posts/{postId}",
  tags: ["Posts"],
  summary: "Get a single post by id",
  request: {
    params: z.object({ postId: z.string() }),
  },
  responses: {
    200: {
      description: "Post fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              post: postSchema,
              commentsCount: z.number(),
              likesCount: z.number(),
              isLiked: z.boolean(),
            }),
          }),
        },
      },
    },
    404: { description: "Post not found" },
  },
})

// ─── Create post ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/posts",
  tags: ["Posts"],
  summary: "Create a new post",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: createPostSchema.extend({
               media: z.array(z.string().openapi({
                              type: "string",
                              format: "binary",
                              })).optional(),
            // media: z.array(z.instanceof(File)).optional(),  //openAPI does not understand this zod schema
          }),
        },
      },
    },
  },
  responses: {
    201: {
      description: "Post created",
      content: {
        "application/json": {
          schema: z.object({ data: z.object({ post: postSchema }) }),
        },
      },
    },
    400: { description: "Post must have either text or media" },
  },
})



// ─── Update post ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/posts/{postId}",
  tags: ["Posts"],
  summary: "Update a post",
  security: [bearerAuth],
  request: {
    params: z.object({ postId: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: updatePostSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Post updated" },
    400: { description: "Validation error" },
    403: { description: "Not authorized" },
    404: { description: "Post not found" },
  },
})

// ─── Delete post ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/posts/{postId}",
  tags: ["Posts"],
  summary: "Delete a post (author, moderator, or admin)",
  security: [bearerAuth],
  request: {
    params: z.object({ postId: z.string() }),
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
    200: { description: "Post deleted" },
    403: { description: "Not authorized" },
    404: { description: "Post not found" },
  },
})

// ─── Like post ────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/posts/{postId}/like",
  tags: ["Posts"],
  summary: "Like a post",
  security: [bearerAuth],
  request: {
    params: z.object({ postId: z.string() }),
  },
  responses: {
    200: { description: "Post liked" },
    400: { description: "Already liked" },
    404: { description: "Post not found" },
  },
})

// ─── Unlike post ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/posts/{postId}/like",
  tags: ["Posts"],
  summary: "Unlike a post",
  security: [bearerAuth],
  request: {
    params: z.object({ postId: z.string() }),
  },
  responses: {
    200: { description: "Post unliked" },
    400: { description: "Not liked yet" },
    404: { description: "Post not found" },
  },
})