# NEXUS — Full-Stack Social Media Platform

> **Note:** This project is not currently hosted online. Follow the [Local Setup Guide](#local-setup-guide) below to run it on your machine.

## About the Project

**NEXUS** is a full-stack social media platform built with the MERN stack and TypeScript. The project covers almost everything one can expect to implement in a modern, production-grade web app. There is another version of the same project built in PERN stack to work with postgreSQL/prisma instead of MongoDB/Mongoose. You can check its PERN version [here]()    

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
- **Email System:** Transactional email notifications and **bulk email** support via Nodemailer, plus scheduled tasks with `node-cron`.
- **API Documentation:** Interactive OpenAPI/Swagger documentation (`swagger-ui-express` + `zod-to-openapi`).

---

## Tech Stack

### Backend
- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database & Caching:** MongoDB (Mongoose), Redis
- **Real-Time:** Socket.IO
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, Passport (`passport-google-oauth20`), Helmet, `express-rate-limit`, `sanitize-html`, CORS
- **Validation & Docs:** Zod, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`
- **Media, Email & Jobs:** Cloudinary, Multer, Nodemailer, `node-cron`, Stripe

### Frontend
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
- **Redis** (local instance or cloud Redis URL)
- Accounts/keys for optional/external services configured in `.env` (e.g., Cloudinary, SMTP/Nodemailer, Google OAuth, Stripe)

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
4. Open `Backend/.env` and fill in your MongoDB URI, Redis URL, JWT secrets, Cloudinary credentials, SMTP settings, etc.
5. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Open a new terminal and navigate to the `Frontend` directory:
   ```bash
   cd Frontend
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
4. Open `Frontend/.env` and configure the API/Socket URLs to point to your local backend.
5. Start the frontend development server:
   ```bash
   npm run dev
   ```

### 3. Open the App
Once both servers are running, open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.
