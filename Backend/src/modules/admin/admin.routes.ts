import { Router } from "express"
import {
  adminSearchUsers,
  adminGetUser,
  banUser,
  unbanUser,
  updateUserRole,
  updateUserPermissions,
  adminGetUserNotifications,
  adminDeleteNotification,
  sendEmailToUsers,
} from "./admin.controller"
import { verifyJWT } from "../../middleware/auth.middleware"
import { requireRole } from "../../middleware/rbac.middleware"
import validate from "../../middleware/validate.middleware"
import {
  banUserSchema,
  updateUserRoleSchema,
  updateUserPermissionsSchema,
  sendEmailSchema,
} from "./admin.validation"

const router = Router()

// all admin routes require authentication + admin role  (common sense)
router.use(verifyJWT)
router.use(requireRole("admin"))    

// ─── User management ──────────────────────────────────────────────────────────
router.get("/users", adminSearchUsers)
router.get("/users/:username", adminGetUser)
router.patch("/users/:username/ban", validate(banUserSchema), banUser)
router.patch("/users/:username/unban", unbanUser)
router.patch("/users/:username/role", validate(updateUserRoleSchema), updateUserRole)
router.patch("/users/:username/permissions", validate(updateUserPermissionsSchema), updateUserPermissions)


// ─── Email ────────────────────────────────────────────────────────────────────
router.post("/email", validate(sendEmailSchema), sendEmailToUsers)

export default router