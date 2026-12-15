import { getIO } from "./socket"
import { IMessage } from "../types/models.types"
import { Types } from "mongoose"


// Sends a message to a conversation room, named with the conversation ID. 
export const emitNewMessage = (
  conversationId: string,
  recipientId: string,  // add this
  message: IMessage,
): void => {
  try {
    const io = getIO()
    // emit to conversation room
    io.to(conversationId).emit("newMessage", {        //if the chat is open they will have event listener for "new message" > get the message > append to chat and rerender. 
      _id: message._id?.toString() || "",
      conversationId,
      content: message.content,                   //all participants recieve it instantly. 
      media: message.media,                       //frontend appends it to the chat and rerenders.
      location: message.location,
      sender: message.sender.toString(),
      createdAt: message.createdAt,
    })


    // emit to recipient's personal room for unread count update  
    // this works even if they haven't opened the conversation
    // we will supress this if the chat is already open :)
    io.to(recipientId).emit("newMessageNotification", {
      conversationId,
      sender: message.sender.toString(),
    })

  } catch (err) {
    console.error("emitNewMessage error:", err)
  }
}