# NEXUS — Full-Stack Social Media Platform | [Live PERN Demo](https://nexussocialplatform-pernstack.onrender.com)

<img src="./Frontend-neo/public/nexus.gif" alt="Demo" width="700">

> **Note:** The MERN project is not currently hosted online; the live demo above uses the PERN version. Follow the [Local Setup Guide](#local-setup-guide) below to run the MERN project on your machine.

## About the Project

I wanted to build something that helps people connect, and that would challenge me as an engineer. The result is NEXUS, a full-stack social media platform built with the MERN stack (MongoDB, Express, React, Node.js) and TypeScript. It covers nearly everything you would expect from a modern, production-grade web app. A second version of the same app is also available in the PERN stack. Both versions are modular, reusable, and thoroughly commented, with each part explained in depth. You can explore the live PERN version [here](https://nexussocialplatform-pernstack.onrender.com) and its source [here](https://github.com/Alamicrodev/NexusSocialPlatform-PERNStack).

---

## Key Features

### Authentication & Access Control
- **JWT Token Architecture:** Refresh tokens stored securely in **HTTP-only cookies**, with short-lived access tokens managed in **Redux** state.
- **OAuth Integration:** Google OAuth 2.0 support via Passport.
- **Role-Based Access Control (RBAC):** Distinct roles for `admin`, `moderator`, and `user`.
- **Permission-Based Access Control (PBAC):** Granular permissions (e.g., permission to write blogs, permission to attach media in post comments).

### State Management & Data Modeling
- **Server State:** **TanStack Query** for data fetching, caching, background synchronization, and devtools.
- **Client State:** **Redux Toolkit** for client-side state and in-memory access token storage.
- **Database Relationships (MongoDB / Mongoose):**
  - **One-to-Many:** Likes and comments on posts.
  - **Many-to-Many:** Followers and following relationships between users.

### Social, Content & Real-Time Features
- **Posts & Media:** Create posts with media/file uploads (Multer + Cloudinary) and add location tags (Leaflet / React-Leaflet).
- **Rich Commenting:** Comment on posts with text and media attachments (controlled via permissions).
- **Blogging Platform:** Full blog creation and reading experience powered by a **TipTap** rich-text editor.
- **Real-Time Chat:** Instant messaging powered by **Socket.IO** WebSockets.
- **Real-Time Notifications:** Live in-app notification system using **Socket.IO** WebSockets.
- **Referral System:** Built-in user referral tracking.

### Administration, Emails & API Docs
- **Admin & Moderation Panel:** Dedicated interface for moderating content, managing users, roles, and permissions.
- **Email System:** Transactional and bulk email support via Brevo's HTTPS API on hosts such as Render that block SMTP ports. Nodemailer SMTP remains available for hosting providers that permit outbound SMTP connections. Scheduled email jobs use `node-cron`.
- **API Documentation:** Interactive OpenAPI/Swagger documentation (`swagger-ui-express` + `zod-to-openapi`).

---

## Tech Stack

### Backend
- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database & Caching:** MongoDB (Mongoose), Redis
- **Real-Time:** Socket.IO
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, Passport (`passport-google-oauth20`), Helmet, `express-rate-limit`, `sanitize-html`, CORS
- **Validation & Docs:** Zod, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`
- **Media, Email & Jobs:** Cloudinary, Multer, Brevo (HTTPS API), Nodemailer (SMTP option), `node-cron`, Stripe

### Frontend (Neo UI)
- **Framework & Build Tool:** React 19, TypeScript, Vite
- **State & Data Fetching:** Redux Toolkit (`react-redux`), TanStack Query (`@tanstack/react-query`)
- **Routing & HTTP:** React Router, Axios
- **Real-Time:** `socket.io-client`
- **UI & Styling:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide Icons, Hugeicons
- **Forms, Rich Text & Maps:** React Hook Form, Zod, TipTap, Leaflet / React-Leaflet, DOMPurify

---

## Local Setup Guide

### Prerequisites
Make sure you have the following installed/available before running the project:
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Redis** (local instance or cloud Redis URL, optional and only needed for mobile app functionality)
- Accounts/keys for optional services configured in `Backend/.env` (e.g., Cloudinary, Brevo email, Google OAuth, Stripe)

### 1. Backend Setup

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your environment file from the template:
   ```bash
   cp .env.template .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.template .env`)*
4. Open `Backend/.env` and fill in your MongoDB URI, Redis URL (optional), JWT secrets, Cloudinary credentials, and other service settings. To send email, configure `BREVO_API_KEY` and a verified `EMAIL_FROM` sender. The commented SMTP variables are an alternative only when your hosting provider allows outbound SMTP.
5. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Open a new terminal and navigate to the `Frontend-neo` directory:
   ```bash
   cd Frontend-neo
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your environment file from the example:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. For local development, keep the example API and Socket.IO URLs pointing to `http://localhost:5000`.
5. Start the frontend development server:
   ```bash
   npm run dev
   ```

### 3. Open the App
Once both servers are running, open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Production: let the backend serve the frontend

The backend automatically serves the frontend when it finds a production build at `Frontend-neo/dist`. Build that folder before starting the backend:

```bash
cd Frontend-neo
npm install
npm run build
cd ../Backend
npm install
npm run build
npm start
```

For a same-origin deployment, the frontend defaults to `/api/v1` for API requests and the current origin for Socket.IO. Set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` in `Frontend-neo/.env` only when hosting the frontend separately. Vite embeds these values into the built files. Set backend `SERVER_URL` and `CLIENT_URL` to the deployed backend URL. On Render, from the repository root, use build command `cd Frontend-neo && npm ci && npm run build && cd ../Backend && npm ci && npm run build` and start command `cd Backend && npm start`.

You can also host the frontend separately. In that setup, build and deploy `Frontend-neo/dist` to your frontend host, set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` to the backend's public URL before building, and set the backend's `CLIENT_URL` to the frontend origin.
