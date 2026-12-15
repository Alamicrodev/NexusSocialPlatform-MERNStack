import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import {
  createReportService,
  getMyReportsService,
  getReportsService,
  getReportService,
  updateReportStatusService,
  deleteReportService,
} from "./reports.service"

// ─── Create report (any user) ─────────────────────────────────────────────────
export const createReport = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await createReportService(req.user!._id, req.body)
  res.status(201).json(new ApiResponse(201, "Report submitted successfully", result))
})

// ___ Get my reports (any user) _______________________________________________
export const getMyReports = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await getMyReportsService(req.user!._id, page, limit)
  res.status(200).json(new ApiResponse(200, "Reports fetched", result))
})

// ─── Get all reports (admin) ──────────────────────────────────────────────────
export const getReports = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { status, type } = req.query as { status?: string; type?: string }
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await getReportsService(status, type, page, limit)
  res.status(200).json(new ApiResponse(200, "Reports fetched", result))
})

// ─── Get single report (admin/moderator/anyUser[reporterORreported]) ────────────────────────────────────────────────
export const getReport = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { reportId } = req.params
  const { _id, role } = req.user!   //it is not undefined, trust me to typescript
  const result = await getReportService(reportId, _id, role)
  res.status(200).json(new ApiResponse(200, "Report fetched", result))
})

// ─── Update report status (admin) ─────────────────────────────────────────────
export const updateReportStatus = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { reportId } = req.params
  const result = await updateReportStatusService(reportId, req.user!._id, req.body)
  res.status(200).json(new ApiResponse(200, "Report status updated", result))
})

// ─── Delete report (admin) ────────────────────────────────────────────────────
export const deleteReport = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { reportId } = req.params
  const result = await deleteReportService(reportId)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})