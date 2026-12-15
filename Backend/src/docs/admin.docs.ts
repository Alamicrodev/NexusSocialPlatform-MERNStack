import { registry } from "../config/swagger"
import { z } from "zod"
import {
  banUserSchema,
  updateUserRoleSchema,
  updateUserPermissionsSchema,
  sendEmailSchema,
} from "../modules/admin/admin.validation"

//registers admin module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.ts), it will trigger these registery.registerPath functions.


const bearerAuth = { bearerAuth: [] }

//Zod schema we will use below
const adminUserSchema = z.object({
  _id: z.string(),
  username: z.string(),
  email: z.string(),
  profilePicture: z.string(),
  bio: z.string(),
  role: z.enum(["user", "moderator", "admin"]),
  permissions: z.array(z.string()),
  isVerified: z.boolean(),
  isBanned: z.boolean(),
  referralCount: z.number(),
  createdAt: z.string(),
})

// ─── Search users ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",                              //HTTP Method 
  path: "/api/v1/admin/users",                //route path 
  tags: ["Admin"],                            //groups routes in Swagger UI 
  summary: "Search all users — admin only",   //short description shown in Swagger UI
  security: [bearerAuth],                     //requires JWT [{ bearerAuth: [] }]  
  request: {
    query: z.object({                         //what req.query looks like (mostly in get requests only)
      q: z.string().optional(),                
      page: z.string().optional(),            //we pass z.object because zod-to-openapi understands ZodSchemas and converts them to OpenAPI schema format automatically.
      limit: z.string().optional(),
    }),                                       //other paths may have params: (like the one just below), for post, put/patch paths we also have body: see its example in the third path below. 
  },
  responses: {                                //responses object with responses
    200: {                                    //response code is the key
      description: "Users fetched",                //response description 
      content: {
        "application/json": {
          schema: z.object({                       //what the response looks like (its schema)
            data: z.object({
              users: z.array(adminUserSchema),     
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
  },
})

// ─── Get user ─────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/admin/users/{username}",
  tags: ["Admin"],
  summary: "Get full user details — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),        //req.params passed in the link itself 
  },
  responses: {
    200: {
      description: "User fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ user: adminUserSchema }),   //this way we can reuse schema we already created 
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "User not found" },
  },
})

// ─── Ban user ─────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/admin/users/{username}/ban",
  tags: ["Admin"],
  summary: "Ban a user — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
    body: {                         //req.body usually only in patch/put or post request.
      content: {                         
        "application/json": {                     
          schema: banUserSchema,        //banUserSchema we already created in admin.validation.ts
        },
      },
    },
  },
  responses: {
    200: { description: "User banned" },
    400: { description: "User already banned or cannot ban admin" },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "User not found" },
  },
})

// ─── Unban user ───────────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/admin/users/{username}/unban",
  tags: ["Admin"],
  summary: "Unban a user — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
  },
  responses: {
    200: { description: "User unbanned" },
    400: { description: "User is not banned" },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "User not found" },
  },
})

// ─── Update role ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/admin/users/{username}/role",
  tags: ["Admin"],
  summary: "Update user role — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: updateUserRoleSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Role updated" },
    400: { description: "Cannot change own role" },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "User not found" },
  },
})

// ─── Update permissions ───────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/admin/users/{username}/permissions",
  tags: ["Admin"],
  summary: "Update user permissions — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: updateUserPermissionsSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Permissions updated" },
    400: { description: "Validation error" },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "User not found" },
  },
})

// ─── Send email ───────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/admin/email",
  tags: ["Admin"],
  summary: "Send email to specific users or all users — admin only",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: sendEmailSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Email sent to N users" },
    400: { description: "Validation error" },
    401: { description: "Not authenticated" },
    403: { description: "Admin only" },
    404: { description: "No users found" },
  },
})