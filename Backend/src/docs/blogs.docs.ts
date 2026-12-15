import { registry } from "../config/swagger"
import { z } from "zod"
import { createBlogSchema, updateBlogSchema } from "../modules/blogs/blogs.validation"

//registers blogs module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.ts), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const blogSchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  coverImage: z.object({
    url: z.string(),
    publicId: z.string(),
    type: z.string(),
  }).optional(),
  author: z.object({
    _id: z.string(),
    username: z.string(),
    profilePicture: z.string(),
  }),
  tags: z.array(z.string()),
  status: z.enum(["draft", "published", "archived"]),
  archivedBy: z.string().optional(),
  archiveReason: z.string().optional(),
  readTime: z.number(),
  publishedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

const blogWithContentSchema = blogSchema.extend({
  content: z.string(),
})


// ─── Get all blogs ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/blogs",                         //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Blogs"],
  summary: "Get all published blogs with optional filters",
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
      tag: z.string().optional(),
      author: z.string().optional(),
      search: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Blogs fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              blogs: z.array(blogSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    404: { description: "Author not found" },
  },
})

// ─── Get blog by slug ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/blogs/{slug}",                    
  tags: ["Blogs"],
  summary: "Get a published blog by slug with full content",
  request: {
    params: z.object({ slug: z.string() }),
  },
  responses: {
    200: {
      description: "Blog fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ blog: blogWithContentSchema }),
          }),
        },
      },
    },
    404: { description: "Blog not found" },
  },
})

// ─── Get author blogs ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/blogs/my-blogs",
  tags: ["Blogs"],
  summary: "Get all blogs by current author including drafts — author or admin only",
  security: [bearerAuth],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    }),
  },
  responses: {
    200: {
      description: "Author blogs fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              blogs: z.array(blogSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: "Author or admin only" },
  },
})

// ─── Create blog ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/blogs",
  tags: ["Blogs"],
  summary: "Create a new blog post — author or admin only",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: createBlogSchema.extend({
            coverImage: z.string().openapi({
                        type: "string",
                        format: "binary",
                        }).optional(),
            // coverImage: z.instanceof(File).optional(),   //openAPI does not understand this zod schema
          }),
        },
      },
    },
  },
  responses: {
    201: {
      description: "Blog created",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ blog: blogWithContentSchema }),
          }),
        },
      },
    },
    403: { description: "Author or admin only" },
    409: { description: "Blog with this title already exists" },
  },
})

// ─── Upload blog media ────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/blogs/upload-media",
  tags: ["Blogs"],
  summary: "Upload image/video/audio to embed in blog content — author or admin only",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: z.object({
            media: z.string().openapi({
                         type: "string",
                         format: "binary",
                        }),
            // media: z.instanceof(File),   //openAPI does not understand this zod schema
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: "Media uploaded",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              url: z.string(),
              type: z.enum(["image", "video", "audio"]),
            }),
          }),
        },
      },
    },
    400: { description: "Documents cannot be embedded in blog content" },
    403: { description: "Author or admin only" },
  },
})

// ─── Get single blog for edit ─────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/blogs/my-blogs/{blogId}",
  tags: ["Blogs"],
  summary: "Get a single blog by ID for editing — author or admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ blogId: z.string() }),
  },
  responses: {
    200: {
      description: "Blog fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ blog: blogWithContentSchema }),
          }),
        },
      },
    },
    403: { description: "Not authorized" },
    404: { description: "Blog not found" },
  },
})

// ─── Update blog ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/blogs/{blogId}",
  tags: ["Blogs"],
  summary: "Update a blog post — author only",
  security: [bearerAuth],
  request: {
    params: z.object({ blogId: z.string() }),
    body: {
      content: {
        "multipart/form-data": {
          schema: updateBlogSchema.extend({
               coverImage: z.string().openapi({
                           type: "string",
                            format: "binary",
                         }).optional(),
            // coverImage: z.instanceof(File).optional(),     //openAPI does not understand this Zod schema
          }),
        },
      },
    },
  },
  responses: {
    200: { description: "Blog updated" },
    400: { description: "Validation error or archived blog" },
    403: { description: "Not authorized" },
    404: { description: "Blog not found" },
  },
})

// ─── Archive blog ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/blogs/{blogId}/archive",
  tags: ["Blogs"],
  summary: "Archive a blog — author, moderator, or admin",
  security: [bearerAuth],
  request: {
    params: z.object({ blogId: z.string() }),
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
    200: { description: "Blog archived" },
    400: { description: "Blog already archived" },
    403: { description: "Not authorized" },
    404: { description: "Blog not found" },
  },
})

// ─── Republish blog ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/blogs/{blogId}/republish",
  tags: ["Blogs"],
  summary: "Republish an archived blog — moderator, admin, or blog:write",
  security: [bearerAuth],
  request: {
    params: z.object({ blogId: z.string() }),
  },
  responses: {
    200: { description: "Blog republished" },
    400: { description: "Blog is not archived" },
    403: { description: "Not authorized" },
    404: { description: "Blog not found" },
  },
})

// ─── Delete blog ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/blogs/{blogId}",
  tags: ["Blogs"],
  summary: "Delete a blog — author or admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ blogId: z.string() }),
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
    200: { description: "Blog deleted" },
    403: { description: "Not authorized" },
    404: { description: "Blog not found" },
  },
})