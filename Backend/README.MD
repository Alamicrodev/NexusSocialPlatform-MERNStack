# NEXUS — Backend

> **Note:** This project is not currently hosted online. See the [root README](../README.md) or the [Local Setup](#local-setup) section below to run it locally.

## About

This is the backend API and WebSocket server for **NEXUS**, a full-stack social media platform built for my portfolio to cover nearly everything expected in a modern, production-grade web application.

---

## Features

- **Authentication & Security:** JWT access/refresh token flow (refresh tokens in HTTP-only cookies), Google OAuth 2.0 (Passport), Helmet, rate limiting, and HTML sanitization (`sanitize-html`).
- **Access Control:** Role-Based Access Control (`admin`, `moderator`, `user`) and Permission-Based Access Control (e.g., `blog:write`, `comment:media`).
- **Database Modeling (MongoDB / Mongoose):** One-to-many relationships (likes/comments on posts) and many-to-many relationships (followers/following).
- **Real-Time Communication:** Live chat and real-time notifications via **Socket.IO**.
- **Media & Uploads:** File and media uploads handled with **Multer** and **Cloudinary**.
- **Email & Scheduled Jobs:** Transactional email notifications and bulk emails via **Nodemailer**, plus scheduled tasks with `node-cron`.
- **Referral System:** Tracks referrals and awards `comment:media` automatically once a user reaches 5 verified referrals.
- **API Documentation:** Interactive OpenAPI/Swagger docs (`swagger-ui-express` + `zod-to-openapi`).

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database & Caching:** MongoDB (Mongoose), Redis
- **Real-Time:** Socket.IO
- **Authentication & Security:** `jsonwebtoken`, `bcryptjs`, `cookie-parser`, Passport (`passport-google-oauth20`), Helmet, `express-rate-limit`, `sanitize-html`, CORS
- **Validation & Docs:** Zod, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`
- **Media, Email & Jobs:** Cloudinary, Multer, Nodemailer, `node-cron`, Stripe

---

## Local Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local or Atlas)
- **Redis** (local or cloud)

### Steps
1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.template` to `.env` and fill in your environment variables (MongoDB URI, Redis URL, JWT secrets, Cloudinary, SMTP, Google OAuth, etc.):
   ```bash
   cp .env.template .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.template .env`)*
4. Start the development server:
   ```bash
   npm run dev
   ```
