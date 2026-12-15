import { registry } from "../config/swagger"
import { z } from "zod"
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../modules/auth/auth.validation"


//registers auth module paths in registery.   
//registry that we created in src/cofig/swagger.ts
//simply by importing this file(in app.ts), it will trigger these registery.registerPath functions.


// ─── Signup ───────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/signup",                     //note: to understand the syntax in registry.registerPath({this}).
  tags: ["Auth"],                                  //Read the comments added in the very first path registered in admin.docs.ts 
  summary: "Register a new user",
  request: {
    body: {
      content: {                            
        "application/json": {                      
          schema: signupSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "User created successfully",
      content: {
        "application/json": {
          schema: z.object({
            statusCode: z.number(),
            message: z.string(),
            data: z.object({
              email: z.string(),
            }),
          }),
        },
      },
    },
    409: { description: "Email or username already taken" },
  },
})



// ─── Login ────────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/login",
  tags: ["Auth"],
  summary: "Login with email and password",
  request: {
    body: {
      content: {
        "application/json": {
          schema: loginSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Login successful",
      content: {
        "application/json": {
          schema: z.object({
            statusCode: z.number(),
            message: z.string(),
            data: z.object({
              accessToken: z.string(),
              user: z.object({
                _id: z.string(),
                username: z.string(),
                email: z.string(),
                role: z.string(),
                permissions: z.array(z.string()),
              }),
            }),
          }),
        },
      },
    },
    401: { description: "Invalid credentials" },
    403: { description: "Account banned" },
  },
})

// ─── Logout ───────────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/logout",
  tags: ["Auth"],
  summary: "Logout current session",
  request: {
    body: {
      required: false,
      content: {
        "application/json": {
          schema: z.object({
            refreshToken: z.string().optional().describe("Required for mobile clients"),
          }),
        },
      },
    },
  },
  responses: {
    200: { description: "Logged out successfully" },
  },
})

// ─── Refresh token ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/refresh-token",
  tags: ["Auth"],
  summary: "Get new access token using refresh token cookie",
  responses: {
    200: {
      description: "Token refreshed",
      content: {
        "application/json": {
          schema: z.object({
            statusCode: z.number(),
            message: z.string(),
            data: z.object({
              accessToken: z.string(),
              refreshToken: z.string().optional().describe("Only included for mobile clients; web clients receive this via httpOnly cookie instead"),
              user: z.object({
                _id: z.string(),
                username: z.string(),
                email: z.string(),
                role: z.string(),
                permissions: z.array(z.string()),
              }),
            }),
          }),
        },
      },
    },
    401: { description: "Invalid or expired refresh token" },
  },
})

// ─── Forgot password ──────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/forgot-password",
  tags: ["Auth"],
  summary: "Request password reset email",
  request: {
    body: {
      content: {
        "application/json": {
          schema: forgotPasswordSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Reset email sent if account exists" },
  },
})


// ─── Reset password ───────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/reset-password",
  tags: ["Auth"],
  summary: "Confirm password reset with token and new password",
  request: {
    body: {
      content: {
        "application/json": {
          schema: resetPasswordSchema,
        },
      },
    },
  },
  responses: {
    200: { description: "Password reset successfully" },
    400: { description: "Invalid or expired token" },
  },
})    
  

// ─── Verify email ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/auth/verify-email",
  tags: ["Auth"],
  summary: "Verify email address via token from email link",
  request: {
    query: z.object({ token: z.string() }),
  },
  responses: {
    302: { description: "Redirects to frontend with code or error" },
  },
})

// ─── Resend verification ──────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/resend-verification",
  tags: ["Auth"],
  summary: "Resend email verification link",
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({ email: z.email() }),
        },
      },
    },
  },
  responses: {
    200: { description: "Verification email sent" },
    400: { description: "Email is already verified" },
    404: { description: "No account found with that email" },
  },
})

// ─── Exchange code ────────────────────────────────────────────────────────────
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/exchange-code",
  tags: ["Auth"],
  summary: "Exchange one-time code for access token (OAuth + email verify)",
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({ code: z.string() }),
        },
      },
    },
  },
  responses: {
    200: {
      description: "Token exchanged",
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              accessToken: z.string(),
              refreshToken: z.string().optional(),
            }),
          }),
        },
      },
    },
    400: { description: "Invalid or expired code" },
  },
})

// ─── Google OAuth ─────────────────────────────────────────────────────────────
registry.registerPath({
  method: "get",
  path: "/api/v1/auth/google",
  tags: ["Auth"],
  summary: "Initiate Google OAuth flow",
  responses: {
    302: { description: "Redirects to Google login page" },
  },
})

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/google/callback",
  tags: ["Auth"],
  summary: "Google OAuth callback — handled by passport",
  responses: {
    302: { description: "Redirects to frontend with code or error" },
  },
})