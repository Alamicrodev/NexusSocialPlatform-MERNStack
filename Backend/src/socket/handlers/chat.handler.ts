import { Server as SocketServer, Socket } from "socket.io"
import Conversation from "../../models/Conversation.model"
import { ServerToClientEvents, ClientToServerEvents, SocketData, socketUser} from "../../types/socket.types"
import { sendMessageService } from "../../modules/messages/messages.service"

// chatHandler: adds a bunch of on("") events to the socket with their handlers. 
export const chatHandler = (                                                       //intakes the io and the socket
  io: SocketServer<ClientToServerEvents, ServerToClientEvents, {}, SocketData>,   
  socket: Socket<ClientToServerEvents, ServerToClientEvents, {}, SocketData>
): void => {

  const userId = socket.data._id.toString()    //gets the user_id, attached in socket middleware, in socket.ts. 

  // ─── Join conversation room ────────────────────────────────────────────────
  // when a user opens a chat 
  socket.on("joinConversation", async (conversationId) => {
    try {
      // verify user is participant and conversation exists before creating/joining a conversation 'room'. 
      const conversation = await Conversation.findById(conversationId)
      if (!conversation) return
      if (!conversation.participants.some(p => p.toString() === userId)) return    //.some() method checks if atleast one element satisfies the given condition, then it returns true. 

      socket.join(conversationId)   //creats a specfic room for that conversation, named on conversation_id. Every user/socket (member of that conversation) can join that room.  
    } catch (err) {
      console.error("joinConversation error:", err)   
    }
  })

  // ─── Leave conversation room ───────────────────────────────────────────────
  // when a user closes a chat 
  // on leaving a conversation
  socket.on("leaveConversation", (conversationId) => {
    socket.leave(conversationId)      //leave the room based on that conversation id.  
  })  



  // ─── Typing indicator ──────────────────────────────────────────────────────
  // emit to the conversation room 
  // client(the one typing) triggers these events, beckend broadcasts this to the conversations.  
  socket.on("typing", (conversationId) => {
    // emit to everyone in room EXCEPT the sender
    socket.to(conversationId).emit("typing", {
      conversationId,
      userId,
    })
  })

  // ─── Stop typing ───────────────────────────────────────────────────────────
  // emit to the conversation room 
  socket.on("stopTyping", (conversationId) => {
    socket.to(conversationId).emit("stopTyping", {
      conversationId,
      userId,
    })
  })
}


  // ─── Send message ──────────────────────────────────────────────────────────
  // User sends a message > via REST POST /messages/:conversationId/messages > Saved in db > Frontend recieves msg obj in response with success.
  // On response > frontend calls this event('sendMessage'), along with message data > Look I just sent this message.
  // Our eventHandler ("sendMessage") is triggered > Then we broadcast it to all members of the conversation, "James sent this message" 
  // All member clients have event listener/handler for "newMessage" > they get it append the msg to conversation real time and rerender (no rest get request made) 
  // note: we can simply skip this by broadcasting "newMessage" right when the user sends a message post request to save in DB. 
  // Fine I will skip this way, it just seems like unecessary stuff in the middle, we will broadcast "newMessage" while saving the msg in db in messages.service.ts > sendMessageService. 
  // socket.on("sendMessage", async (data) => {
  //   try {
  //     // emit to everyone in the conversation room including sender
  //     io.to(data.conversationId).emit("newMessage", data.message)
  //   } catch (err) {
  //     console.error("sendMessage error:", err)
  //   }
  // })
   
// Complete Picture of what is going on:  
//  Open conversation (front end, socket joins conversation room)
//         │
//         ▼
// GET messages (REST)
//         │
//         ▼
// Display history (from conversation model)
//         │
//         ▼
// User sends message 
//         │
//         ▼
// POST message (REST)   
//         │
//         ▼
// Save in DB  ( respond back to front-end with message object in REST apis )    1     Note: we can just skip these 4 steps, but simply broadcasting while saving to the db itself, so the above handler becomes pointless. 
//         │                    
//         ▼
// socket.emit("sendMessage") from front-end                                     2
//         │                                                                                    
//         ▼
// Server socket recieves the ("sendMessage") event above.                       3       WE ACTUALLY DID SKIP ALL THESE 4 :)))) 
//         |
//         ▼
// Server broadcasts newMessage to every conversation member.                    4 
//         │
//         ▼
// Clients append message to state (instead of making real rest request to backend)
//         │
//         ▼
// React rerenders chat


