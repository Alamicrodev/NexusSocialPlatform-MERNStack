import Report from "../../models/Report.model"
import User from "../../models/User.model"
import Notification from "../../models/Notification.model"
import { sendNotification } from "../../utils/sendNotification"
import ApiError from "../../utils/apiError"
import { IReport } from "../../types/models.types"
import { CreateReportInput, UpdateReportStatusInput } from "./reports.validation"
import Post from "../../models/Post.model"
import Blog from "../../models/Blog.model"

interface ReportResult {
  report: IReport
}

interface ReportsResult {
  reports: IReport[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}


// reports.populate.ts   whenver we get report we will populate all of these properties
export const REPORT_POPULATE = [
  { path: "reporter", select: "username profilePicture" },
  { path: "post", select: "text media" },
  { path: "comment", select: "text post" }, // `post` = the comment's parent post id, for deep-linking
  { path: "account", select: "username profilePicture" },
  { path: "blog", select: "title slug coverImage author status" },
  { path: "reviewedBy", select: "username" },
]


// ─── Create report ────────────────────────────────────────────────────────────
export const createReportService = async (
  userId: string,
  data: CreateReportInput
): Promise<ReportResult> => {

  // can't report yourself
  // no longer needed because we use self report to apply for permissions and roles :) 
  // if (data.type === "account" && data.account === userId) {
  //   throw new ApiError(400, "You cannot report yourself")
  // }

  //preventing duplicate reports if previous one is pending
  const targetId = data[data.type]  //getting the id of post/comment/account/blog whichever was the "type" reported.

  const existing = await Report.findOne({
    reporter: userId,
    type: data.type,
    [data.type]: targetId,
    status: "pending",
  })

  if (existing) {
    throw new ApiError(
      409,
      `You already have a pending report/request for this ${data.type}, please wait until it is resolved.`
    )
  }

  //if a blog is reported, we will check if the user is the author of the blog, if yes then we know its a republish request, we check to confirm if the blog is archived by staff and the reason starts with "[REPUBLISH REQUEST]" then we will allow the report to be created. Otherwise we will throw an error.
  if (data.type === "blog") {
    const blog = await Blog.findById(data.blog)
    if (!blog) throw new ApiError(404, "Blog not found")

    if (blog.author.toString() === userId) {
      // the only allowed self-report is a republish request on a blog post that staff archived
      const archivedByStaff =
        blog.status === "archived" && !!blog.archivedBy && blog.archivedBy.toString() !== userId
      if (!archivedByStaff || !data.reason.startsWith("[REPUBLISH REQUEST]")) {
        throw new ApiError(400, "You can only request a review for a post a moderator archived")
      }
    }
  }

  
  const report = await Report.create({
    reporter: userId,
    type: data.type,
    post: data.post || undefined,
    comment: data.comment || undefined,
    account: data.account || undefined,
    blog: data.blog || undefined, 
    reason: data.reason,
  })

  return { report }
}

// Get Reports Submitted by a user 
export const getMyReportsService = async (
  userId: string,
  page: number,
  limit: number
): Promise<ReportsResult> => {
  const [reports, total] = await Promise.all([   //we run 2 queries 
    Report.find({ reporter: userId })   
      .populate(REPORT_POPULATE)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Report.countDocuments({ reporter: userId }),      //get the report count 
  ])

  return { reports, total, page, limit }
}



// ─── Get all reports (admin) ──────────────────────────────────────────────────
export const getReportsService = async (
  status: string | undefined,
  type: string | undefined,
  page: number,
  limit: number
): Promise<ReportsResult> => {
  const filter: Record<string, any> = {}
  if (status) filter.status = status
  if (type) filter.type = type

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate(REPORT_POPULATE)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Report.countDocuments(filter),
  ])

  return { reports, total, page, limit }
}

// ─── Get single report (admin/moderator/user[if reporter or reported]) ────────────────────────────────────────────────
export const getReportService = async (
  reportId: string,
  userId: string,
  userRole: string
): Promise<ReportResult> => {
  const report = await Report.findById(reportId)
    .populate(REPORT_POPULATE)

  if (!report) throw new ApiError(404, "Report not found") 

  // mod/admin can see any report
  const isModOrAdmin = userRole === "moderator" || userRole === "admin"  
  const isReporter = (report.reporter as any)?._id?.toString() === userId    //whether the user is reporter  //also we put report.reporter? because the reporter may have deleted their account and could be null, you can't get null._id
  

  // regular user can only see reports they submitted
  if (!isModOrAdmin && !isReporter) {
  throw new ApiError(403, "Not authorized to view this report")
}

  return { report }
}

// ─── Update report status (admin) ─────────────────────────────────────────────
export const updateReportStatusService = async (
  reportId: string,
  adminId: string,
  data: UpdateReportStatusInput
): Promise<ReportResult> => {
  const report = await Report.findById(reportId)
   .populate("reporter", "username profilePicture")
   .populate("post", "text media")
   .populate("comment", "text")
   .populate("account", "username profilePicture bio")
   .populate("blog", "title slug coverImage")
  //  .populate("reviewedBy", "username")    //we will populate this after we save umm

  if (!report) throw new ApiError(404, "Report not found")

  report.status = data.status
  report.reviewedBy = adminId as any
  if (data.adminMsg) report.adminMsg = data.adminMsg
  await report.save()
  await report.populate("reviewedBy", "username")

  // only notify when actually resolved or dismissed — not just "reviewed"
  if (data.status === "resolved" || data.status === "dismissed") {


    // notify reporter — their report was handled
    const reporterId = (report.reporter as any)?._id.toString()   //could be null if the reporter deleted their account
    if (reporterId) {
        await sendNotification({
        recipientId: reporterId,
        type: "report:reviewed",                  //something that you reported was reviewed
        reportId: reportId,                       //pass in the reportId for the user to see. 
        emailSubject: "Your report has been reviewed",
        emailHtml: `
          <h1>Report Update</h1>
          <p>You reported ${report.type === 'account'? 'an' : 'a'} ${report.type} on Nexus on ${new Date(report.createdAt).toLocaleString()}. </p>  
          <p>Your report status has been updated and is ${data.status}.</p>
          ${data.adminMsg ? `<p>Admin Comment: ${data.adminMsg}</p>` : "none"}
        `,
      })
    }
  }

  return { report }
}

// ─── Delete report (admin) ────────────────────────────────────────────────────
export const deleteReportService = async (
  reportId: string
): Promise<MessageResult> => {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError(404, "Report not found")

  await report.deleteOne()

  return { message: "Report deleted" }
}



