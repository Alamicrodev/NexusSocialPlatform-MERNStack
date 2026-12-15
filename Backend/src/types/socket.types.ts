import { IUserAuth } from "./express"
import { IMedia, NotificationType } from "./models.types"

//types defiend for Socket.io which will be used for instant communication between client and server.
//using Web Sockets. 

export interface socketUser {       //just a user type that we might need in a socket communication
    _id : string, 
    username: string,
    profilePicture: string
}

// what the frontend needs to display a message instantly
interface SocketMessage {
  _id: string                     //message id
  conversationId: string          
  content: string                 //message text
  media: IMedia | undefined       //message media
  location: { lat: number; lng: number } | undefined    //if location is shared
  sender: socketUser              
  createdAt: Date
}

// what the frontend needs to display a notification instantly
interface SocketNotification {
  _id: string
  type: NotificationType        // import from models.types
  sender: socketUser             // notification from 
  post?: string       // just the id is enough here
  comment?: string   
  createdAt: Date
}

export interface ServerToClientEvents {
  newMessage: (message: SocketMessage) => void
  newMessageNotification: (message: SocketMessage) => void
  newNotification: (notification: SocketNotification) => void
  onlineUsers: (userIds: string[]) => void
  userOnline: (userId: string) => void     // just id is fine here
  userOffline: (userId: string) => void    // just id is fine here
  typing: (data: { conversationId: string; userId: string }) => void
  stopTyping: (data: { conversationId: string; userId: string }) => void
}


export interface ClientToServerEvents {
  joinConversation: (conversationId: string) => void
  leaveConversation: (conversationId: string) => void
  // sendMessage: (data: {
  //   conversationId: string                       
  //   message: SocketMessage                     
  // }) => void
  typing: (conversationId: string) => void
  stopTyping: (conversationId: string) => void
}

export interface SocketData extends socketUser {}    //This is just IUserAuth but for a socket connection basically the user data that we need to pass in a socket connection between user(client) and server.
                                                     //So in each small communication we know who the user is. 



                                                     