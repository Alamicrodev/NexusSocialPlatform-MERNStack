import User from "../../models/User.model"
import Notification from "../../models/Notification.model"
import ApiError from "../../utils/apiError"
import sendEmail from "../../utils/sendEmail"
import { sendNotification } from "../../utils/sendNotification"
import { IUser, INotification, Permission } from "../../types/models.types"
import {
  BanUserInput,
  UpdateUserRoleInput,
  UpdateUserPermissionsInput,
  SendEmailInput,
} from "./admin.validation"


// Typescript Interfaces 
interface UsersResult {
  users: IUser[]
  total: number
  page: number
  limit: number
}

interface UserResult {
  user: IUser
}

interface NotificationsResult {
  notifications: INotification[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}
// end of TypeScript Interfaces


// ─── Search users ─────────────────────────────────────────────────────────────
export const adminSearchUsersService = async (
  query: string,
  page: number,
  limit: number
): Promise<UsersResult> => {
  
    const filter = query
    ? {
        $or: [
          { username: { $regex: query, $options: "i" } },       //search for query in username
          { email: { $regex: query, $options: "i" } },          //search for query in email 
        ],
      }
    : {}

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password -refreshTokens -emailVerificationToken -emailVerificationExpires -passwordResetToken -passwordResetExpires") //deselect these props
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ])

  return { users, total, page, limit }   //return users with ammount etc
}

// ─── Get user by username ─────────────────────────────────────────────────────
export const adminGetUserService = async (
  username: string
): Promise<UserResult> => {
  const user = await User.findOne({ username })
    .select("-password -refreshTokens -emailVerificationToken -emailVerificationExpires -passwordResetToken -passwordResetExpires")  //not selecting these useless queries 

  if (!user) throw new ApiError(404, "User not found")   //if no user with username then we throw this error 

  return { user }   //we return the user 
}

// ─── Ban user ─────────────────────────────────────────────────────────────────
export const banUserService = async (
  username: string,
  data: BanUserInput,
  adminId: string
): Promise<MessageResult> => {
  const user = await User.findOne({ username })

  if (!user) throw new ApiError(404, "User not found")

  // can't ban another admin (smart)
  if (user.role === "admin") {
    throw new ApiError(403, "You cannot ban another admin")
  }

  // can't ban yourself
  if (user._id.toString() === adminId) {
    throw new ApiError(400, "You cannot ban yourself")
  }

  if (user.isBanned) {
    throw new ApiError(400, "User is already banned")
  }

  user.isBanned = true
  // invalidate all sessions
  user.refreshTokens = []
  await user.save()

  // notify user with email, we are not sending notification in this case XD
  await sendEmail({
    to: user.email,
    subject: "Your Nexus account has been banned",
    html: `
      <h1>Account Banned</h1>
      <p>Your account has been banned for the following reason:</p>
      <p>${data.reason}</p>
      <p>If you believe this is a mistake, please contact support.</p>
    `,
  })

  return { message: `User ${username} has been banned` }
}

// ─── Unban user ───────────────────────────────────────────────────────────────
export const unbanUserService = async (
  username: string
): Promise<MessageResult> => {
  const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")

  if (!user.isBanned) {   //incase user is not banned 
    throw new ApiError(400, "User is not banned")
  }

  user.isBanned = false
  await user.save()

  // notify user
  await sendEmail({
    to: user.email,
    subject: "Your Nexus account has been unbanned",
    html: `
      <h1>Account Unbanned</h1>
      <p>Your account has been unbanned. You can now login again.</p>
    `,
  })

  return { message: `User ${username} has been unbanned` }
}

// ─── Update user role ─────────────────────────────────────────────────────────
export const updateUserRoleService = async (
  username: string,
  data: UpdateUserRoleInput,
  adminId: string
): Promise<MessageResult> => {
  const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")

  // can't change your own role
  if (user._id.toString() === adminId) {
    throw new ApiError(400, "You cannot change your own role")
  }

  const oldRole = user.role          // read BEFORE assigning
  const newRole = data.role

  user.role = data.role    //update user role from the req.body data
  await user.save()

    await sendNotification({
    recipientId: user._id.toString(),
    senderId: undefined, // system action
    type: "role:updated",
    emailSubject: "Nexus: Role Updated",
    emailHtml: `
      <h1>Role Update</h1>
      <p>Your role has been changed from <strong>${oldRole}</strong> to <strong>${newRole}</strong>.</p>
    `,
  })

  return { message: `User ${username} role updated to ${data.role}` }
}

// ─── Update user permissions ──────────────────────────────────────────────────
export const updateUserPermissionsService = async (
  username: string,
  data: UpdateUserPermissionsInput
): Promise<MessageResult> => {
  const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")

    //needed to notify user 
    const oldPermissions: string[] = [...user.permissions]   // copy before assigning
    const newPermissions: string[] = data.permissions
    const added = newPermissions.filter(p => !oldPermissions.includes(p))
    const removed = oldPermissions.filter(p => !newPermissions.includes(p))

   if (added.length === 0 && removed.length === 0) return { message: `No Changes in Permissions` }   // no change


  user.permissions = data.permissions as Permission[]   //data.permission is string[] it cannot be appointed to user.permissions which is Permission[]
  await user.save()

   //notify user 
   const list = (items: string[]) =>
  `<ul>${items.map(p => `<li>${p}</li>`).join("")}</ul>`
  await sendNotification({
    recipientId: user._id.toString(),
    senderId: undefined, // system action
    type: "permissions:updated",
    emailSubject: "Nexus: Your permissions have been updated",
    emailHtml: `
      <h1>Permissions Update</h1>
      ${added.length ? `<p>Permissions granted:</p>${list(added)}` : ""}
      ${removed.length ? `<p>Permissions removed:</p>${list(removed)}` : ""}
    `,
  })


  return { message: `User ${username} permissions updated` }
}


// ─── Get user notifications ───────────────────────────────────────────────────
export const adminGetUserNotificationsService = async (
  username: string,
  page: number,
  limit: number
): Promise<NotificationsResult> => {
  const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")

  const [notifications, total] = await Promise.all([
    Notification.find({ recipient: user._id })
      .populate("sender", "username profilePicture")
      .populate("post", "text media")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Notification.countDocuments({ recipient: user._id }),
  ])

  return { notifications, total, page, limit }
}

// ─── Delete user notification ─────────────────────────────────────────────────
export const adminDeleteNotificationService = async (
  notificationId: string
): Promise<MessageResult> => {
  const notification = await Notification.findById(notificationId)
  if (!notification) throw new ApiError(404, "Notification not found")

  await notification.deleteOne()

  return { message: "Notification deleted" }
}

// ─── Send email to specific users ─────────────────────────────────────────────
export const sendEmailToUsersService = async (
  data: SendEmailInput
): Promise<MessageResult> => {
  let users: IUser[]

  if (data.userIds && data.userIds.length > 0) {
    // send to specific users
    users = await User.find({
      _id: { $in: data.userIds },
      isBanned: false,
    }).select("email username")
  } else {
    // send to all users
    users = await User.find({ isBanned: false }).select("email username")
  }

  if (users.length === 0) {
    throw new ApiError(404, "No users found")
  }

  // send emails in parallel — batched to avoid overwhelming email server
  const batchSize = 50
  for (let i = 0; i < users.length; i += batchSize) {   //in every iteration, it updates the value of i to the nextbatch begining point. 
    const batch = users.slice(i, i + batchSize)
    await Promise.all(
      batch.map(user =>
        sendEmail({
          to: user.email,
          subject: data.subject,
          html: data.html,
        })
      )
    )
  }


  return { message: `Email sent to ${users.length} users` }
}