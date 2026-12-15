import Comment from "../../models/Comment.model"
import Post from "../../models/Post.model"
import User from "../../models/User.model"
import Notification from "../../models/Notification.model"
import { sendNotification, SendNotificationParams } from "../../utils/sendNotification"
// import { emitNotification } from "../../socket/emitNotification"
import ApiError from "../../utils/apiError"
import { uploadToCloudinary, deleteFromCloudinary } from "../../middleware/upload.middleware"
import { CreateCommentInput, UpdateCommentInput } from "./comments.validation"
import { IComment, IMedia, NotificationType } from "../../types/models.types"
import { Types } from "mongoose"

// Typescript Interfaces
interface CommentResult {
  comment: IComment
}

interface CommentsResult {
  comments: IComment[]
  total: number
  page: number
  limit: number
}

interface CommentWithRepliesResult {
  comments: (IComment & { replies: IComment[] })[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}
// end of Typescript Interfaces 


// ─── Create comment ───────────────────────────────────────────────────────────
export const createCommentService = async (
  userId: string,
  postId: string,
  data: CreateCommentInput,
  file?: Express.Multer.File,
  hasMediaPermission?: boolean
): Promise<CommentResult> => {
  const post = await Post.findById(postId)
  if (!post) throw new ApiError(404, "Post not found")

  // handle media upload
  let media = undefined
  if (file) {
    // check permission
    if (!hasMediaPermission) {  
      throw new ApiError(403, "You don't have permission to post media in comments")
    }
    const { url, publicId } = await uploadToCloudinary(file, "nexus/comments")
    const type = file.mimetype.startsWith("image") ? "image"
      : file.mimetype.startsWith("video") ? "video"
      : file.mimetype.startsWith("audio") ? "audio"
      : "document"
    media = { url, publicId, type, originalName: file.originalname }  as IMedia  
  }

  // must have text or media
  if (!data.text && !media) {
    throw new ApiError(400, "Comment must have either text or media")
  }


  // Parent Comment verifications 
  // if parent is set, verify parent comment exists
  const parentComment = data.parent ? await Comment.findById(data.parent) : null
  if (data.parent && !parentComment) throw new ApiError(404, "Parent comment not found")
  
  // verify parent belongs to same post
  if (parentComment && parentComment.post.toString() !== postId) {
    throw new ApiError(400, "Parent comment does not belong to this post")
   }
   // enforce one level — parent must be a top level comment
  if (parentComment && parentComment.parent) {
    throw new ApiError(400, "You can only reply to top level comments")
   }

   
  //create comment 
  const comment = await Comment.create({
    author: userId,
    post: postId,
    text: data.text || "",
    media,
    parent: data.parent || undefined,
    taggedUsers: data.taggedUsers || [],
  })

  //update post commentCount
  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } })

  



  // ─── Notifications ─────────────────────────────────────────────────────────

  // notify post author of new comment — don't notify yourself
  if (post.author.toString() !== userId) {
    
      const sendNotificationParams : SendNotificationParams = {
        recipientId: post.author.toString(),   //toString because otherwise its a Mongoose Types.ObjectId which will not be accepted
        senderId: userId,
        type: "comment" as NotificationType,  //trust me it is a NotificationType(literal strings), otherwise it thinks its just a string.
        postId: postId,
        commentId: comment._id.toString(),
      }

     await sendNotification(sendNotificationParams);   //creates a notification using notification model, and emits(using socket/emitNotification.ts), also emails if allowed.

  }
  
   

  // notify parent comment author of reply — don't notify yourself
  if (data.parent) {
          //get that parent comment(we already did above)
    if (parentComment && parentComment.author.toString() !== userId) {    //makesure the parent comment is not of the person who made this comment
      
      const sendNotificationParams : SendNotificationParams = {
                    recipientId: parentComment.author.toString(),     
                    senderId: userId,
                    type: "reply" as NotificationType,      //trust me its a NotificationType(literal strings)
                    postId: postId,
                    commentId: comment._id.toString(),
      }
      
      await sendNotification(sendNotificationParams) //create Notification, send emit(push notif), send email(if allowed).
        
    }
  }

  // we have to notify the repliedTo user 
  // notify replyToUser if different from parent comment author
    if (data.replyToUser && 
    data.replyToUser !== userId &&
    data.replyToUser !== parentComment?.author.toString()
    ) {
      const sendNotificationParams : SendNotificationParams = {
        recipientId: data.replyToUser.toString(),  
        senderId: userId,
        type: "reply" as NotificationType,            //if your confused read comments in the above cases where we send notifs. 
        postId: postId,
        commentId: comment._id.toString(),
      }
      await sendNotification(sendNotificationParams)
    }


  // notify tagged users
  if (data.taggedUsers && data.taggedUsers.length > 0) {
    const taggedUsersInDb = await User.find({
      _id: { $in: data.taggedUsers, $ne: userId },      //get all tagged users (we get user ids from frontend)
             //ne = not equal            //not including the logged in user 
    })

    const notificationsParams = taggedUsersInDb.map(taggedUser =>  {     //for every tagged user we return this object 
         return  {                                                       
                recipientId: taggedUser._id.toString(),   
                senderId: userId,
                type: "tag:comment" as NotificationType,    //if your confused read comments in the above cases where we send notif. 
                postId: postId,
                commentId: comment._id.toString(),
              }
           }
      )
    await Promise.all(notificationsParams.map(notificationParam => sendNotification(notificationParam)))   // .map method returns a list of promises [promise1, promise2] because sendNotification is an async function.
      //sendNotification function: creates Notification, send emit(push notif), send email(if allowed), for all tagged users asyncronously. 
     
  }      

  return { comment }
}


// ─── Get comments for a post ──────────────────────────────────────────────────
export const getPostCommentsService = async (
  postId: string,
  page: number,
  limit: number,
  currentUserId?: string
): Promise<CommentWithRepliesResult> => {
  const post = await Post.findById(postId)  //get post 
  if (!post) throw new ApiError(404, "Post not found")


  // get top level comments only, not replies 
  const comments = await Comment.find({ post: postId, parent: undefined })
    .populate("author", "username profilePicture")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Comment.countDocuments({ post: postId, parent: undefined })

    // instead of fetching actual replies
    // just get the count per comment

    const commentIds = comments.map(c => c._id)  //for all comments get an array with comment ids 



    // one query gets counts for ALL comments
    const replyCounts = await Comment.aggregate([
    { $match: { parent: { $in: commentIds } } },           //Find all comments whose parent is one of these comment IDs.
    { $group: { _id: "$parent", count: { $sum: 1 } } }     //Group documents by their parent field. //For every document in the group, add 1 to count 
    ])                                                     // so we get the id of the parent comment and the count of replies to that parent comment.

            // Reply count looks like: 
            //  [
            //   {
            //     _id: A,
            //     count: 3
            //   },
            //   {
            //     _id: B,
            //     count: 2
            //   }
            // ]


    // map counts to comments   { commentId: replyCount, commentId2: replyCount and so on... }
    const replyCountMap = replyCounts.reduce((acc, curr) => {   //accumulator stores the last value from last iteration, you can give it a default value, which we did = {} 
    acc[curr._id.toString()] = curr.count     //current is the iterable variable, which goes through each element in the array. 
    return acc                          //returning acc for next iteration
    }, {} as Record<string, number>)    //here we gave default value for curr {} 


    const commentsWithCount = comments.map(comment => ({    //with each comment we simply add replies count.
    ...comment.toObject(),
    isLiked: currentUserId
    ? comment.likes.some(id => id.toString() === currentUserId)   //checks if current user has liked that comment.
    : false,
    repliesCount: replyCountMap[comment._id.toString()] || 0
    }))

  return { comments: commentsWithCount as any, total, page, limit }
}


// ─── Get replies for a comment ────────────────────────────────────────────────
// getCommentRepliesService stays the same
export const getCommentRepliesService = async (
  commentId: string,
  page: number,
  limit: number
): Promise<CommentsResult> => {
  const comment = await Comment.findById(commentId)
  if (!comment) throw new ApiError(404, "Comment not found")

  // enforce top level comment only
  if (comment.parent) {
    throw new ApiError(400, "Can only get replies for top level comments")
  }

  const replies = await Comment.find({ parent: commentId })
    .populate("author", "username profilePicture")
    .populate("replyToUser", "username")
    .sort({ createdAt: 1 })   //we order them by oldest First
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Comment.countDocuments({ parent: commentId })

  return { comments: replies, total, page, limit }
}


// ─── Update comment ───────────────────────────────────────────────────────────
export const updateCommentService = async (
  commentId: string,
  userId: string,
  data: UpdateCommentInput
): Promise<CommentResult> => {
  const comment = await Comment.findById(commentId)
  if (!comment) throw new ApiError(404, "Comment not found")

  if (comment.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to update this comment")
  }

  //we are not allowing users to change media/tagged users/ replied to users in their comment.

  comment.text = data.text   
  comment.isEdited = true  // mark as edited

  await comment.save()

  return { comment }
}


// ─── Delete comment ───────────────────────────────────────────────────────────
export const deleteCommentService = async (
  commentId: string,
  userId: string,
  userRole: string, 
  reason?: string,      //reason passed in by admin 
): Promise<MessageResult> => {
  const comment = await Comment.findById(commentId)
  if (!comment) throw new ApiError(404, "Comment not found")

  const isAuthor = comment.author.toString() === userId
  const isModOrAdmin = userRole === "moderator" || userRole === "admin"

  if (!isAuthor && !isModOrAdmin) {
    throw new ApiError(403, "You are not authorized to delete this comment")
  }

  //notify the author incase of admin action 
  if (!isAuthor && isModOrAdmin) {
    
    const sendNotificationParams : SendNotificationParams = {
        recipientId: comment.author.toString(),  
        senderId: undefined,   //system action               
        type: "delete:comment" as NotificationType,
        reason: reason, 
        postId: comment.post.toString(),
        commentId: comment._id.toString(),
        emailSubject: "Nexus: Your comment was removed.",
          emailHtml: `<h1>Content Review</h1>
          <p>Your comment was reviewed and has been removed for violating guidelines. </p>
          ${comment.text ? `<blockquote>${comment.text}</blockquote>` : "<p><em>[Media comment]</em></p>"} 
          <p>Reason: ${reason} </p>`
    }

     await sendNotification(sendNotificationParams);  //create Notification, send emit(push notif), send email(if allowed & necessary)
  }


  // delete media from cloudinary if exists
  if (comment.media) {
    await deleteFromCloudinary(comment.media.publicId)
  }

  // update postCommentCount
  await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } })

  // also decrement for each reply deleted
  const repliesCount = await Comment.countDocuments({ parent: commentId })
  if (repliesCount > 0) {
    await Post.findByIdAndUpdate(comment.post, { 
      $inc: { commentsCount: -repliesCount } 
    })
  }

  // delete all replies too
  await Comment.deleteMany({ parent: commentId })  


  await comment.deleteOne()

  return { message: "Comment deleted successfully" }
}


// ─── Like comment ─────────────────────────────────────────────────────────────
export const likeCommentService = async (
  commentId: string,
  userId: string
): Promise<MessageResult> => {
  // const comment = await Comment.findByIdAndUpdate(
  //   commentId,                                               //find comment where _id = commentId
  //   { $addToSet: { likes: new Types.ObjectId(userId) } },    //Add this value to the array only if it is not already present.  //preventing some user from liking twice, $addToSet is different from $push because it prevents duplicates.
  //   { new: true }                    //Return the updated version(after making above changes) not the past version to comment variable.
  // )

  // if (!comment) throw new ApiError(404, "Comment not found")

  const comment = await Comment.findOneAndUpdate(
    { _id: commentId, likes: { $ne: new Types.ObjectId(userId) } },   //find comment where _id = commentId and likers don't include current userId
    { $addToSet: { likes: new Types.ObjectId(userId) }, $inc: { likesCount: 1 } },   //Add this value to the array only if it is not already present and increment likes count.  //preventing some user from liking twice, $addToSet is different from $push because it prevents duplicates 
    { new: true }   
  )

  if (!comment) {
    const exists = await Comment.exists({ _id: commentId })            //if comment exists, that means user has already liked it.    
    if (!exists) throw new ApiError(404, "Comment not found")
    throw new ApiError(400, "You have already liked this comment")
  }

  // notify comment author — don't notify yourself
  if (comment.author.toString() !== userId) {

    const sendNotificationParams : SendNotificationParams = {
      recipientId: comment.author.toString(),                  //by default its mongoose Types.ObjectId() we make it string bc SendNotificationParams only accepts strings
      senderId: userId,                              
      type: "like:comment",
      postId: comment.post.toString(),
      commentId: comment._id.toString(),
    }
    await sendNotification(sendNotificationParams);   //create Notification, send emit(push notif), send email(if allowed & necessary)
  }

  return { message: "Comment liked" }
}

// ─── Unlike comment ───────────────────────────────────────────────────────────
export const unlikeCommentService = async (
  commentId: string,
  userId: string
): Promise<MessageResult> => {
  // const comment = await Comment.findByIdAndUpdate(
  //   commentId,
  //   { $pull: { likes: new Types.ObjectId(userId) } },     //remove the user from the array of users who liked this 
  //   { new: true }              //return the updated version of the comment to comment var, not old version.
  // )
  // if (!comment) throw new ApiError(404, "Comment not found")

  const comment = await Comment.findOneAndUpdate(
    { _id: commentId, likes: new Types.ObjectId(userId) },    //find comment where id = commentId and likes includes currentUserId
    { $pull: { likes: new Types.ObjectId(userId) }, $inc: { likesCount: -1 } },  //remove the user from the array of users who liked this and decrement likes count
    { new: true }
  )

  if (!comment) {
    const exists = await Comment.exists({ _id: commentId })       //if comment exists, that means user has already liked the comment.
    if (!exists) throw new ApiError(404, "Comment not found")
    throw new ApiError(400, "You have not liked this comment")
  }

  return { message: "Comment unliked" }
}