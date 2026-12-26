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
- **Email & Scheduled Jobs:** Transactional and bulk email via Brevo's HTTPS API. Nodemailer SMTP can be used on hosts that allow outbound SMTP; Render blocks SMTP ports 25, 465, and 587. Scheduled tasks use `node-cron`.
- **Referral System:** Tracks referrals and awards `comment:media` automatically once a user reaches 5 verified referrals.
- **API Documentation:** Interactive OpenAPI/Swagger docs (`swagger-ui-express` + `zod-to-openapi`).

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database & Caching:** MongoDB (Mongoose), Redis
- **Real-Time:** Socket.IO
- **Authentication & Security:** `jsonwebtoken`, `bcryptjs`, `cookie-parser`, Passport (`passport-google-oauth20`), Helmet, `express-rate-limit`, `sanitize-html`, CORS
- **Validation & Docs:** Zod, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`
- **Media, Email & Jobs:** Cloudinary, Multer, Brevo (HTTPS API), Nodemailer (SMTP option), `node-cron`, Stripe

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
3. Copy `.env.template` to `.env` and fill in your environment variables (MongoDB URI, optional Redis URL, JWT secrets, Cloudinary, Google OAuth, etc.). For email, set `BREVO_API_KEY` and `EMAIL_FROM` to a sender verified in Brevo. The commented SMTP variables are for a host that allows SMTP connections:
   ```bash
   cp .env.template .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.template .env`)*
4. Start the development server:
   ```bash
   npm run dev
   ```

## Serve the frontend from this backend

The Express app serves the React frontend when `../Frontend-neo/dist` exists. From the repository root, build the frontend first, then build and start the backend:

```bash
cd Frontend-neo
npm install
npm run build
cd ../Backend
npm install
npm run build
npm start
```

For same-origin deployments, the frontend defaults to `/api/v1` for API requests and the current origin for Socket.IO. Set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` in `Frontend-neo/.env` only when hosting the frontend separately. Vite embeds these values at build time. Set `SERVER_URL` and `CLIENT_URL` in the backend environment to the public backend URL. On Render, the repository-root build command is `cd Frontend-neo && npm ci && npm run build && cd ../Backend && npm ci && npm run build`, and the start command is `cd Backend && npm start`.

If the frontend is hosted separately, point `VITE_API_BASE_URL` and `VITE_SOCKET_URL` to the backend URL before building, and set `CLIENT_URL` to the frontend origin.
