import User from "../models/User.model"
import Notification from "../models/Notification.model"
import { emitNotification } from "../socket/emitNotification"
import sendEmail from "./sendEmail"
import { NotificationType } from "../types/models.types"
import { Types } from "mongoose"
import { ReasonPhrases } from "http-status-codes"


// This util creates a Notification object using Notification Model. 
// Then if the user has Notification Type(email and push) turned on:
// This util sends users Notifications thorugh email and push(Web Socket)

//Typescript Interface
export interface SendNotificationParams {
  recipientId: string
  senderId?: string
  type: NotificationType
  postId?: string
  commentId?: string
  blogSlug?:string 
  reportId?: string 
  reason?: string               //reason in case of delete:post, delete:comment, delete: blog, archive: blog etc.
  emailSubject?: string
  emailHtml?: string
}


// Notification types that should also send email (we don't wanna send emails on likes, comments, tags it maybe repititive and annoying)
// If you wanna send email on any other notification type, add it here :) 
const EMAIL_NOTIFICATION_TYPES: NotificationType[] = [
  "report:reviewed",  //case where you reported something(comment, post, profile) and it resolved.
  "delete:post",      //admin actions 
  "delete:comment",   
  "delete:blog", 
  "archive:blog",
  "role:updated",          //case where new role is given or taken away
  "permissions:updated"   //case where a permission is granted or taken away
]


//send notif utility function that: 
// i. creates notification object in db 
// ii. Sends push notificiation  (if user has enabled)
// iii. Sends email for the notification  (if user has enabled) 

export const sendNotification = async (params: SendNotificationParams): Promise<void> => {
  const { recipientId, senderId, type, postId, commentId, blogSlug, reportId, reason, emailSubject, emailHtml } = params    //check them up in type, many are optional

  // get recipients email notification preferences
  const recipient = await User.findById(recipientId).select("notifications email")  //user model (we are getting notification preferences[email, push] and their email property. 
  if (!recipient) return   

  //always create the notification object 
  const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId || undefined,
      type,                            // in models.types.ts NotificationType
      post: postId || undefined,
      comment: commentId || undefined,
      blog: blogSlug || undefined,
      report: reportId || undefined,
      reason: reason || undefined, 
    })

  // ─── Push notification ─────────────────────────────────────────────────────
  if (recipient.notifications.push) {     //if they have push notifications on
    // emit in real time to their personal room.
    emitNotification(recipientId, notification)  
  }

  // ─── Email notification ────────────────────────────────────────────────────
  if (   
    recipient.notifications.email &&  //only send if the recipient has turned on email notifications. 
    EMAIL_NOTIFICATION_TYPES.includes(type) &&
    emailSubject &&
    emailHtml
  ) {
    await sendEmail({
      to: recipient.email,
      subject: emailSubject,
      html: emailHtml,
    })
  }
}