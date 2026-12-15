import { Router } from "express"
import {
  createReport,
  getMyReports,
  getReports,
  getReport,
  updateReportStatus,
  deleteReport,
} from "./reports.controller"
import {verifyJWT} from "../../middleware/auth.middleware"
import { requireRole } from "../../middleware/rbac.middleware"
import validate from "../../middleware/validate.middleware"
import { createReportSchema, updateReportStatusSchema } from "./reports.validation"

const router = Router()

router.use(verifyJWT)

// ─── User routes ──────────────────────────────────────────────────────────────
router.post("/", validate(createReportSchema), createReport)    //for user to create report 
// user can see their own reports
router.get("/my-reports", getMyReports)
// to see a Single report 
// we do admin authentication in the service itself.
// bcz a normal user can see a specific report they submitted or were reported in
router.get("/:reportId", getReport)   


// ─── Admin only routes ────────────────────────────────────────────────────────
router.get("/", requireRole("admin", "moderator"), getReports)
router.patch("/:reportId/status", requireRole("admin", "moderator"), validate(updateReportStatusSchema), updateReportStatus)
router.delete("/:reportId", requireRole("admin"), deleteReport)    //only admin can delete report

export default router