import { registry } from "../config/swagger"
import { z } from "zod"
import { createReportSchema, updateReportStatusSchema } from "../modules/reports/reports.validation"
import MediaSchema from "../models/shared/Media.schema"

//registers reports module paths in registery.
//registry that we created in src/config/swagger.ts
//simply by importing this file(in app.js), it will trigger these registery.registerPath functions.

const bearerAuth = { bearerAuth: [] }


const mediaSchema = z.object({
  url: z.string(),
  publicId: z.string(),
  type: z.enum(["image", "video", "audio", "document"]),
  originalName: z.string(),
})

const reportSchema = z.object({
  _id: z.string(),
  reporter: z.object({
    _id: z.string(),
    username: z.string(),
    profilePicture: z.string(),
  }).nullable().optional(),
  type: z.enum(["post", "comment", "account", "blog"]),
  post: z.object({ _id: z.string(), text: z.string().optional() }).optional(),
  comment: z.object({ _id: z.string(), text: z.string() }).optional(),
  account: z.object({ _id: z.string(), username: z.string() }).optional(),
  blog: z.object({ _id: z.string(), title: z.string() }).optional(),
  reason: z.string(),
  status: z.enum(["pending", "reviewing", "resolved", "dismissed"]),
  adminMsg: z.string().optional(),
  reviewedBy: z.object({ username: z.string() }).optional(),
  createdAt: z.string(),
})

// ─── Create report ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/reports",            //note: to understand the syntax in registry.registerPath({this}), read the comments added in the very first path registered in admin.docs.ts 
  tags: ["Reports"],
  summary: "Submit a report for a post, comment, account, or blog",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: createReportSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Report submitted",
      content: {
        "application/json": {
          schema: z.object({ data: z.object({ report: reportSchema }) }),
        },
      },
    },
    400: { description: "Validation error or invalid republish request" },
    404: { description: "Blog not found" },
    409: { description: "Already reported this content" },
  },
})


// ─── Get own reports ──────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/reports/my-reports",
  tags: ["Reports"],
  summary: "Get reports submitted by current user",
  security: [bearerAuth],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Reports fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              reports: z.array(reportSchema),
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

// ─── Get single report ────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/reports/{reportId}",
  tags: ["Reports"],
  summary: "Get a single report — reporter or mod/admin",
  security: [bearerAuth],
  request: {
    params: z.object({ reportId: z.string() }),
  },
  responses: {
    200: {
      description: "Report fetched",
      content: {
        "application/json": {
          schema: z.object({ data: z.object({ report: reportSchema }) }),
        },
      },
    },
    403: { description: "Not authorized to view this report" },
    404: { description: "Report not found" },
  },
})

// ─── Get all reports (mod/admin) ──────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/reports",
  tags: ["Reports"],
  summary: "Get all reports with filters — moderator or admin only",
  security: [bearerAuth],
  request: {
    query: z.object({
      status: z.enum(["pending", "reviewing", "resolved", "dismissed"]).optional(),
      type: z.enum(["post", "comment", "account", "blog"]).optional(),
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: "Reports fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              reports: z.array(reportSchema),
              total: z.number(),
              page: z.number(),
              limit: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: "Moderator or admin only" },
  },
})

// ─── Update report status ─────────────────────────────────────────────────────
registry.registerPath({
  method: "patch",
  path: "/api/v1/reports/{reportId}/status",
  tags: ["Reports"],
  summary: "Update report status — moderator or admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ reportId: z.string() }),
    body: {
      content: {
        "application/json": {
          schema: updateReportStatusSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Report status updated, notifications sent" },
    403: { description: "Moderator or admin only" },
    404: { description: "Report not found" },
  },
})

// ─── Delete report ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "delete",
  path: "/api/v1/reports/{reportId}",
  tags: ["Reports"],
  summary: "Delete a report — admin only",
  security: [bearerAuth],
  request: {
    params: z.object({ reportId: z.string() }),
  },
  responses: {
    200: { description: "Report deleted" },
    403: { description: "Admin only" },
    404: { description: "Report not found" },
  },
})