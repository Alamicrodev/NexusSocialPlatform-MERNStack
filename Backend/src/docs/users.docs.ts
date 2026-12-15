import { registry } from "../config/swagger"
import { z } from "zod"
import { updateProfileSchema, updateNotificationSettingsSchema, updatePasswordSchema, updatePreferencesSchema } from "../modules/users/users.validation"

//registers users module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.js), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const publicUserSchema = z.object({
  _id: z.string(),
  username: z.string(),
  profilePicture: z.string(),
  bio: z.string(),
  createdAt: z.string(),
  followersCount: z.number(),
  followingCount: z.number(),
})

const UserSummarySchema = z.object({
  _id: z.string(),
  username: z.string(),
  profilePicture: z.string().nullable(),
  bio: z.string().nullable(),
})

const FollowListResponseSchema = z.object({
  users: z.array(UserSummarySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
})

const OwnUserSchema = z.object({
  _id: z.string(),
  username: z.string(),
  email: z.string().email(),
  profilePicture: z.string(),
  bio: z.string(),
  role: z.enum(["user", "moderator", "admin", "author"]),
  isVerified: z.boolean(),
  isBanned: z.boolean(),
  permissions: z.array(
    z.enum(["comment:media", "post:story", "go:live", "create:poll"])
  ),
  referralCount: z.number(),
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
  }),
  preferences: z.object({
    theme: z.enum(["light", "dark", "system"]),
    language: z.string(),
  }),
  stripeSubscriptionId: z.string().optional(), // only present once the user has subscribed
  createdAt: z.string(),
  updatedAt: z.string(),
  __v: z.number(),
})

const OwnProfileResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    user: OwnUserSchema,
    followersCount: z.number(),
    followingCount: z.number(),
  }),
})



// ─── Get own profile ──────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/users/me",         //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Users"],
  summary: "Get current user profile",
  security: [bearerAuth],
  responses: {
    200: {
      description: "Profile fetched",
      content: {
        "application/json": {
          schema: OwnProfileResponseSchema,
        },
      },
    },
    401: { description: "Missing or invalid access token" },
    404: { description: "User not found" }, 
  },
})

// ─── Update profile ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/users/me",
  tags: ["Users"],
  summary: "Update own profile (username, bio, profile picture)",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: updateProfileSchema.extend({
               profilePicture: z.string().openapi({
                                type: "string",
                                format: "binary",
                               }).optional(),        
            // profilePicture: z.instanceof(File).optional(),   //openAPI does not understand this Zod schema.
          }),
        },
      },
    },
  },
  responses: {
    200: { description: "Profile updated" },
    404: { description: "User not found" },
    409: { description: "Username already taken" },
  },
})

// ─── Update password ──────────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/users/me/password",
  tags: ["Users"],
  summary: "Update password",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: updatePasswordSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Password updated" },
    400: { description: "Google OAuth account has no password" },
    401: { description: "Current password incorrect" },
    404: { description: "User not found" },
  },
})


// ─── Update notification settings ─────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/users/me/notifications",
  tags: ["Users"],
  summary: "Update notification preferences",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: updateNotificationSettingsSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Notification settings updated" },
    404: { description: "User not found" },
  },
})

// ─── Update preferences ───────────────────────────────────────────────────────
registry.registerPath({
  method: "put",
  path: "/api/v1/users/me/preferences",
  tags: ["Users"],
  summary: "Update user preferences (e.g. theme)",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: updatePreferencesSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Preferences updated" },
    400: { description: "Validation error" },
    401: { description: "Not authenticated" },
    404: { description: "User not found" },
  },
})

// ─── Get user profile ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/users/{username}",
  tags: ["Users"],
  summary: "Get public profile by username",
  request: {
    params: z.object({ username: z.string() }),
  },
  responses: {
    200: {
      description: "Profile fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              user: publicUserSchema,
              isFollowing: z.boolean(),
            }),
          }),
        },
      },
    },
    404: { description: "User not found" },
  },
})

// ─── Follow user ──────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/users/{username}/follow",
  tags: ["Users"],
  summary: "Follow a user",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
  },
  responses: {
    200: { description: "Now following user" },
    400: { description: "Cannot follow yourself" },
    404: { description: "User not found" },
  },
})

// ─── Unfollow user ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/users/{username}/follow",
  tags: ["Users"],
  summary: "Unfollow a user",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
  },
  responses: {
    200: { description: "Unfollowed user" },
    400: { description: "Not following this user" },
    404: { description: "User not found" },
  },
})

// ─── Get followers ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/users/{username}/followers",
  tags: ["Users"],
  summary: "Get user followers with pagination",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Followers fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              users: z.array(UserSummarySchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    404: { description: "User not found" },
  },
})

// ─── Get following ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/users/{username}/following",
  tags: ["Users"],
  summary: "Get users this user is following",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Following fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              users: z.array(UserSummarySchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    404: { description: "User not found" },
  },
})

// ─── Search users ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/users/search",
  tags: ["Users"],
  summary: "Search users by username or bio",
  security: [bearerAuth],
  request: {
    query: z.object({
      q: z.string(),
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Users fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              users: z.array(UserSummarySchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
  },
})
