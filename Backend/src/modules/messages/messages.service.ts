import Conversation from "../../models/Conversation.model"
import { emitNewMessage } from "../../socket/emitNewMessage"
import User from "../../models/User.model"
import ApiError from "../../utils/apiError"
import { uploadToCloudinary } from "../../middleware/upload.middleware"
import { IConversation, IMedia, IMessage } from "../../types/models.types"
import { Types } from "mongoose"
import { string } from "zod"

// Typescript Interfaces 
interface ConversationResult {
  conversation: IConversation
}

interface ConversationsResult {
  conversations: IConversation[]
  total: number
  page: number
  limit: number
}

interface MessagesResult {
  messages: IMessage[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}
// end of TypeScript interfaces 


// ─── Get or create conversation ───────────────────────────────────────────────
export const getOrCreateConversationService = async (
  userId: string,
  targetUsername: string
): Promise<ConversationResult> => {

  //make sure the user exists 
  const targetUser = await User.findOne({ username: targetUsername })
  if (!targetUser) throw new ApiError(404, "User not found")   

  // make sure your not messaging yourself 
  if (targetUser._id.toString() === userId) {
    throw new ApiError(400, "You cannot message yourself")
  }

  // check if conversation already exists between these two users and get it
  let conversation = await Conversation.findOne({
    participants: { $all: [userId, targetUser._id] },
  }).populate("participants", "username profilePicture")

  // create if not exists
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [userId, targetUser._id],
      messages: [],
    })
    conversation = await conversation.populate("participants", "username profilePicture") //get pfp and username for participants
  }

  return { conversation }   //gets the messages array aswell 
}


// ___ Get unread messages count _________________
export const getUnreadMessageCountService = async (userId: string): Promise<number> => {
  const userObjectId = new Types.ObjectId(userId)

  const result = await Conversation.aggregate([
    { $match: { participants: userObjectId } },
    { $unwind: "$messages" },
    {
      $match: {
        "messages.read": false,
        "messages.sender": { $ne: userObjectId },
      },
    },
    { $count: "unreadCount" },
  ])

  return result[0]?.unreadCount ?? 0
}


// ─── Get all conversations for user ──────────────────────────────────────────
export const getConversationsService = async (
  userId: string,
  page: number,
  limit: number
): Promise<ConversationsResult> => {
  const conversations = await Conversation.aggregate([       //mongoose aggregate lets you build complex data-processing pipelines that go far beyond what find() can do. 
    // aggregate intakes a list of queries, each query does something with data.
    // find conversations where user is participant
    { $match: { participants: new Types.ObjectId(userId) } },    //find() automatically casts strings to ObjectIds, but aggregate() generally does not.

    // sort by last message
    { $sort: { lastMessage: -1 } },

    // pagination
    { $skip: (page - 1) * limit },
    { $limit: limit },

    // add computed fields
    { $addFields: {
      lastMessage: { $last: "$messages" },  // get last message(element) only from messages array.
      unreadCount: {
        $size: {                      //i want you to ge the size of 
          $filter: {                  // filter 
            input: "$messages",       // through messages array
            as: "msg",                // nameit msg
            cond: {                   // filtering condition 
              $and: [                 // and operation 
                { $ne: ["$$msg.sender", new Types.ObjectId(userId)] },   //msg.sender is not equal to userId 
                { $eq: ["$$msg.read", false] }                           //msg.read = false
              ]
            }
          }
        }
      },
      messages: "$$REMOVE",  // remove messages array from output, we don't want all messages only the last message. (notice how we did this inside add fields)
    }},

    // populate participants with username and profile picture
    { $lookup: {                           
      from: "users",                      //from users model 
      localField: "participants",         //prop name in conversations model 
      foreignField: "_id",                //prop name in users model 
      as: "participants",                 //populate by name   
      pipeline: [                         //basically another aggregation pipeline, to filter through the users. (here in this pipeline we only have 1 query)     
        { $project: { username: 1, profilePicture: 1 } }       //For each matched user, only keep username and profilePicture.   
      ]
    }},
  ])

  const total = await Conversation.countDocuments({ participants: new Types.ObjectId(userId) })

  return { conversations, total, page, limit }
}


// ─── Get a single conversation ─────────────────────────────────────────────────
export const getConversationService = async (
  conversationId: string,
  userId: string
): Promise<{ conversation: IConversation }> => {

  // make sure conversation exists, populated the same way getConversations does
  const conversation = await Conversation.findById(conversationId)
    .populate("participants", "username profilePicture") // match getConversations' select exactly

  if (!conversation) throw new ApiError(404, "Conversation not found")

  // make sure user is a participant
  if (!conversation.participants.some(p => p._id.toString() === userId)) {
    throw new ApiError(403, "Not authorized")
  }

  return { conversation }
}


// ─── Get messages in a conversation ──────────────────────────────────────────
export const getMessagesService = async (
  conversationId: string,
  userId: string,
  page: number,
  limit: number
): Promise<MessagesResult> => {
  
  // make sure conversation exists 
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) throw new ApiError(404, "Conversation not found")

  // make sure user is a participant
  // if false, we make it true to throw error 
  if (!conversation.participants.some(p => p.toString() === userId)) {    //.some method: if atleast one element satifies the condition returns true 
    throw new ApiError(403, "Not authorized")
  }


  const total = conversation.messages.length

  // paginate messages — newest first, then reverse for display
  const messages = conversation.messages
    .slice()             //creates a copy of messages array
    .reverse()           //reverses it  (so we get newest first)
    .slice((page - 1) * limit, page * limit)    //get new array with from index (a to b)
    .reverse()                                  //reverse it again so now we have oldest first. (this way we can prepend them as we scroll up) 

  return { messages, total, page, limit }
}

// ─── Send message ─────────────────────────────────────────────────────────────
export const sendMessageService = async (
  conversationId: string,
  userId: string,
  content: string,                  
  file?: Express.Multer.File,
  location?: {name:string; lat: number; lng: number }
): Promise<{ message: IMessage }> => {
    // get conversation 
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) throw new ApiError(404, "Conversation not found")

  // make sure user is a participant
  if (!conversation.participants.some(p => p.toString() === userId)) {
    throw new ApiError(403, "Not authorized")
  }

  // handle media upload
  let media : IMedia | undefined = undefined
  if (file) {
    const { url, publicId } = await uploadToCloudinary(file, "nexus/messages")
    const type = file.mimetype.startsWith("image") ? "image"
      : file.mimetype.startsWith("video") ? "video"
      : file.mimetype.startsWith("audio") ? "audio"
       : "document" as IMedia['type'] // By default TS considers it a string type. 
                                     // We tell it to behave like the "image" | "video" | "audio" | "document", the specific literal type we defined in IMedia['type'].
    media = { url, publicId, type, originalName: file.originalname }
  }

  // must have content, media or location
  if (!content && !media && !location) {
    throw new ApiError(400, "Message must have content, media or location")
  }

  const newMessage: IMessage = {
    sender: new Types.ObjectId(userId),
    content: content || "",
    media,
    location,
    read: false,
    createdAt: new Date(),
  }

  conversation.messages.push(newMessage)
  conversation.lastMessage = new Date()  //update last message date 
  await conversation.save()

  // return the last message (the one we just added)
  const savedMessage = conversation.messages[conversation.messages.length - 1]
  
  // get the other participant
  const recipientId = conversation.participants
    .find(p => p.toString() !== userId)      //find conversation pariticipants whose id != userId
    ?.toString()                             //you can later modify this if you want like a group chat thing or something.

  // emit to everyone(WebSocket) in the conversation room(named after the conversation id) including sender.  
  emitNewMessage(conversationId, recipientId!,  savedMessage)                                            //from src/socket/socket.ts
  //if the chat is open they(other participants) will have event listener for "newMessage" > get the message > append to chat and rerender.
  //It also emits another message(msg alert) to recipient's personal room, they get this whether or not they have chat open, this one serves as new msg alert, front-end listener listens to "newMessageNotification". We send senderID and conversationId. 
  //We will somehow prevent this alert in front-end if that chat is open?   

  return { message: savedMessage }
}




// ─── Mark messages as read ────────────────────────────────────────────────────
export const markMessagesAsReadService = async (
  conversationId: string,
  userId: string
): Promise<MessageResult> => {
    // get conversation 
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) throw new ApiError(404, "Conversation not found")

    // make sure user is participant 
  if (!conversation.participants.some(p => p.toString() === userId)) {
    throw new ApiError(403, "Not authorized")
  }

  // mark all messages not sent by this user as read
  conversation.messages = conversation.messages.map(msg => {
    if (msg.sender.toString() !== userId && !msg.read) {
      msg.read = true
    }
    return msg
  })

  await conversation.save()

  return { message: "Messages marked as read" }
}

// ___ Get Unread Messages Count ____________________________________________________ 
export const getUnreadMessagesCountService = async (
  userId: string,
  conversationId?: string
): Promise<{ unreadCount: number }> => {

  const conversations = await Conversation.find({ participants: userId })

  let unreadCount = 0
  conversations.forEach(conversation => {
    conversation.messages.forEach(message => {
      if (message.sender.toString() !== userId && !message.read) {
        unreadCount++
      }
    })
  })

  return { unreadCount }
}


// ─── Delete message ───────────────────────────────────────────────────────────
export const deleteMessageService = async (
  conversationId: string,
  messageId: string,
  userId: string
): Promise<MessageResult> => {
    // find conversation 
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) throw new ApiError(404, "Conversation not found")

    // find message index in messages array 
  const messageIndex = conversation.messages.findIndex(
    msg => msg._id?.toString() === messageId
  )

  // if no message index found, throw error 
  if (messageIndex === -1) throw new ApiError(404, "Message not found")

  const message = conversation.messages[messageIndex]    //we get the message with index

  // only sender can delete their message
  if (message.sender.toString() !== userId) {
    throw new ApiError(403, "You can only delete your own messages")
  }

  // delete media from cloudinary if exists
  if (message.media) {
    const { deleteFromCloudinary } = await import("../../middleware/upload.middleware")  //import delete from cloudinary middleware
    await deleteFromCloudinary(message.media.publicId)    //delete from cloudinary
  }

  // remove message from array
  conversation.messages.splice(messageIndex, 1)  //remove the message 
  await conversation.save()    //save the conversation

  return { message: "Message deleted" }    
}

// ─── Delete conversation ──────────────────────────────────────────────────────
export const deleteConversationService = async (
  conversationId: string,
  userId: string
): Promise<MessageResult> => {
  //get conversation 
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) throw new ApiError(404, "Conversation not found")

  // if user not in participants 
  // resolves to false if not in participants > makes it true with ! > throw error 
  if (!conversation.participants.some(p => p.toString() === userId)) {    //.some method checks if atleast one element in array verifies the condition = true 
    throw new ApiError(403, "Not authorized")
  }

  await conversation.deleteOne()    //delete that conversation 

  return { message: "Conversation deleted" }
}



