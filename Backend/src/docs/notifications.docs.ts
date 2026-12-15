import { registry } from "../config/swagger"
import { z } from "zod"

//registers notifcations module paths in registery.
//registry that we created in src/config/swagger.ts.
//simply by importing this file(in app.ts), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const notificationSchema = z.object({
  _id: z.string(),
  recipient: z.string(),
  sender: z.object({
    _id: z.string(),
    username: z.string(),
    profilePicture: z.string(),
  }).optional(),
  type: z.string(),
  post: z.object({ _id: z.string(), text: z.string() }).optional(),
  comment: z.string().optional(),
  report: z.string().optional(),
  reason: z.string().optional(),
  read: z.boolean(),
  createdAt: z.string(),
})

// ─── Get notifications ────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/notifications",                   //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Notifications"],
  summary: "Get paginated notifications for current user",
  security: [bearerAuth],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Notifications fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              notifications: z.array(notificationSchema),
              total: z.number(),
              unreadCount: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
  },
})

// ─── Get unread count ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/notifications/unread-count",
  tags: ["Notifications"],
  summary: "Get unread notification count for badge display",
  security: [bearerAuth],
  responses: {
    200: {
      description: "Unread count fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ unreadCount: z.number() }),
          }),
        },
      },
    },
  },
})

// ─── Mark as read ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/notifications/{notificationId}/read",
  tags: ["Notifications"],
  summary: "Mark a notification as read",
  security: [bearerAuth],
  request: {
    params: z.object({ notificationId: z.string() }),
  },
  responses: {
    200: { description: "Notification marked as read" },
    403: { description: "Not authorized" },
    404: { description: "Notification not found" },
  },
})

// ─── Mark all as read ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/notifications/read-all",
  tags: ["Notifications"],
  summary: "Mark all notifications as read",
  security: [bearerAuth],
  responses: {
    200: { description: "All notifications marked as read" },
  },
})

// ─── Delete notification ──────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/notifications/{notificationId}",
  tags: ["Notifications"],
  summary: "Delete a notification (recipient or admin)",
  security: [bearerAuth],
  request: {
    params: z.object({ notificationId: z.string() }),
  },
  responses: {
    200: { description: "Notification deleted" },
    403: { description: "Not authorized" },
    404: { description: "Notification not found" },
  },
})

// ─── Delete all notifications ─────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/notifications",
  tags: ["Notifications"],
  summary: "Delete all notifications for current user",
  security: [bearerAuth],
  responses: {
    200: { description: "All notifications deleted" },
  },
})