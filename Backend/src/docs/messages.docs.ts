import { registry } from "../config/swagger"
import { z } from "zod"

//registers messages module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.js), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }

const participantSchema = z.object({
  _id: z.string(),
  username: z.string(),
  profilePicture: z.string(),
})

const messageSchema = z.object({
  _id: z.string(),
  sender: z.string(),
  content: z.string(),
  media: z.object({
    url: z.string(),
    publicId: z.string(),
    type: z.enum(["image", "video", "audio", "document"]),
  }).optional(),
  location: z.object({
    name: z.string(),
    lat: z.number(),
    lng: z.number(),
  }).optional(),
  read: z.boolean(),
  createdAt: z.string(),
})

const conversationSchema = z.object({
  _id: z.string(),
  participants: z.array(participantSchema),
  lastMessage: z.object({
    content: z.string(),
    sender: z.string(),
    createdAt: z.string(),
  }).optional(),
  unreadCount: z.number(),
  updatedAt: z.string(),
})

// ─── Get conversations ────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/messages",               //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Messages"],
  summary: "Get all conversations for current user sorted by recent activity",
  security: [bearerAuth],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Conversations fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              conversations: z.array(conversationSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
  },
})

// ─── Get or create conversation ───────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/messages/with/{username}",
  tags: ["Messages"],
  summary: "Get or create conversation with a user",
  security: [bearerAuth],
  request: {
    params: z.object({ username: z.string() }),
  },
  responses: {
    200: {
      description: "Conversation fetched or created",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ conversation: conversationSchema }),
          }),
        },
      },
    },
    400: { description: "Cannot message yourself" },
    404: { description: "User not found" },
  },
})

// ─── Get messages ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/messages/{conversationId}/messages",
  tags: ["Messages"],
  summary: "Get paginated messages in a conversation",
  security: [bearerAuth],
  request: {
    params: z.object({ conversationId: z.string() }),
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Messages fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              messages: z.array(messageSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: "Not a participant" },
    404: { description: "Conversation not found" },
  },
})

// ─── Get single conversation ──────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/messages/{conversationId}",
  tags: ["Messages"],
  summary: "Get a single conversation by ID",
  security: [bearerAuth],
  request: {
    params: z.object({ conversationId: z.string() }),
  },
  responses: {
    200: {
      description: "Conversation fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ conversation: conversationSchema }),
          }),
        },
      },
    },
    403: { description: "Not a participant" },
    404: { description: "Conversation not found" },
  },
})

// ─── Send message ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/messages/{conversationId}/messages",
  tags: ["Messages"],
  summary: "Send a message — also emits via Socket.io in real time",
  security: [bearerAuth],
  request: {
    params: z.object({ conversationId: z.string() }),
    body: {
      content: {
        "multipart/form-data": {                      //incase of special media 
          schema: z.object({
            content: z.string().optional(),
            location: z.string().optional().describe('JSON stringified { name: string, lat: number, lng: number }'),
              media: z.string().openapi({
                     type: "string",
                     format: "binary",
                     }).optional(),     
            // media: z.instanceof(File).optional(),     //openAPI does not understand this zod schema             
          }),
        },
      },
    },
  },
  responses: {
    201: {
      description: "Message sent",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({ message: messageSchema }),
          }),
        },
      },
    },
    400: { description: "Message must have content, media or location" },
    403: { description: "Not a participant" },
    404: { description: "Conversation not found" },
  },
})

// ─── Mark messages as read ────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/messages/{conversationId}/messages/read",
  tags: ["Messages"],
  summary: "Mark all messages in conversation as read",
  security: [bearerAuth],
  request: {
    params: z.object({ conversationId: z.string() }),
  },
  responses: {
    200: { description: "Messages marked as read" },
    403: { description: "Not a participant" },
    404: { description: "Conversation not found" },
  },
})

// ─── Delete message ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/messages/{conversationId}/messages/{messageId}",
  tags: ["Messages"],
  summary: "Delete a message (sender only)",
  security: [bearerAuth],
  request: {
    params: z.object({
      conversationId: z.string(),
      messageId: z.string(),
    }),
  },
  responses: {
    200: { description: "Message deleted" },
    403: { description: "Can only delete own messages" },
    404: { description: "Message not found" },
  },
})

// ─── Delete conversation ──────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/messages/{conversationId}",
  tags: ["Messages"],
  summary: "Delete entire conversation",
  security: [bearerAuth],
  request: {
    params: z.object({ conversationId: z.string() }),
  },
  responses: {
    200: { description: "Conversation deleted" },
    403: { description: "Not a participant" },
    404: { description: "Conversation not found" },
  },
})

// ─── Get unread count ─────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/messages/unread-count",
  tags: ["Messages"],
  summary: "Get total unread message count across all conversations",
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