import { registry } from "../config/swagger"
import { z } from "zod"

const bearerAuth = { bearerAuth: [] }

// ─── Create donation checkout ──────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/payments/donate",
  tags: ["Payments"],
  summary: "Create a one-time donation checkout session",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            amount: z.number()
              .min(1, { message: "Minimum donation is $1" })
              .max(10000, { message: "Maximum donation is $10,000" }),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: "Checkout session created — redirect user to returned URL",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              url: z.string(),  // Stripe hosted checkout URL
            }),
          }),
        },
      },
    },
    400: { description: "Invalid amount" },
    401: { description: "Not authenticated" },
    500: { description: "Failed to create checkout session" },
  },
})

// ─── Create subscription checkout ─────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/payments/subscribe",
  tags: ["Payments"],
  summary: "Create a recurring subscription checkout session",
  security: [bearerAuth],
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            priceId: z.string(),  // Stripe price ID from dashboard
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: "Checkout session created — redirect user to returned URL",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              url: z.string(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    500: { description: "Failed to create checkout session" },
  },
})

// ─── Cancel subscription ───────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/payments/subscribe/cancel",
  tags: ["Payments"],
  summary: "Cancel an active subscription",
  security: [bearerAuth],
  responses: {
    200: { description: "Subscription cancelled successfully" },
    400: { description: "Failed to cancel subscription" },
    401: { description: "Not authenticated" },
    404: { description: "User not found" },
  },
})

// ─── Get session status (after checkout of donate/subscribe) ───────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/payments/subscribe/status",
  tags: ["Payments"],
  summary: "Get session status after checkout — call on success page",
  security: [bearerAuth],
  request: {
    query: z.object({
      sessionId: z.string(),  // from Stripe success URL ?session_id=
    }),
  },
  responses: {
    200: {
      description: "Subscription status fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              status: z.string(),
              subscriptionId: z.string().optional(),
            }),
          }),
        },
      },
    },
    400: { description: "Session ID required" },
    401: { description: "Not authenticated" },
  },
})

// ___ Get Subscription Status ____________________________________________________
registry.registerPath({
  method: "get",
  path: "/api/v1/payments/subscribe/me",
  tags: ["Payments"],
  summary: "Check if current user has an active subscription",
  security: [bearerAuth],
  responses: {
    200: {
      description: "Subscription status fetched",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              isSubscribed: z.boolean(),
              subscription: z.object({
                id: z.string(),
                status: z.string(),
              }).optional(),
              current_period_end: z.union([z.string(), z.number()]).optional(),
            }),
          }),
        },
      },
    },
    401: { description: "Not authenticated" },
    404: { description: "User not found" },
  },
})

// ─── Stripe webhook ────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/payments/webhook",
  tags: ["Payments"],
  summary: "Stripe webhook endpoint — do not call directly, Stripe calls this",
  responses: {
    200: { description: "Webhook received" },
    400: { description: "Invalid webhook signature" },
  },
})