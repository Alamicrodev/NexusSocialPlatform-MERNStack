import { Server as HttpServer } from "http"
import { Server as SocketServer } from "socket.io"
import jwt from "jsonwebtoken"
import { IUserAuth } from "../types/express.d"
import { ServerToClientEvents, ClientToServerEvents, SocketData } from "../types/socket.types"
import { chatHandler } from "./handlers/chat.handler"
import { notificationHandler } from "./handlers/notification.handler"


                                                  
let io: SocketServer<ClientToServerEvents,                    // creating io of the SocketServer(Server) type, remember its in reality only called Server, we renamed it to SocketServer look at it in imports.   
                     ServerToClientEvents,                    // class SocketServer<T,U,V,X>   //its just a class with generics that you fill up, btw in TS you can also use a class as a type :)    
                     {},                                      // SocketServer class allows us to create a server.  
                     SocketData>                              // We have defined these types in src/types/socket.types                       

// Track active socket IDs per user so multi-tab users stay online until all tabs disconnect
const onlineUserSockets = new Map<string, Set<string>>()




export const initSocket = (httpServer: HttpServer): void => {     //initSocket function: socket initializer, intakes httpServer object. 
  io = new SocketServer(httpServer, {                             //it attaches itself the httpServer so the http connection can then handle socket connections too. 
    cors: {
      origin: true,             //process.env.CLIENT_URL   //Allow Socket.IO connections coming from CLIENT_URL.
      credentials: true,                           //allows credentials such as: Cookies, Authorization headers, Session IDs to be sent with requests.
    },
  })

  // ─── Auth middleware: similar to express middlware ─────────────────────────────────────────────────────────
  // verify JWT before allowing any socket connection
  io.use((socket, next) => {      //intakes socket(one connected user) and next.  
    try {
      const token = socket.handshake.auth.token  // frontend sends token here

      if (!token) {
        return next(new Error("No token provided"))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as IUserAuth     //jwt verify the token 
      socket.data._id = decoded._id as any                                                 //attach userID to the socket (just like we do with req.user) 
      socket.data.username = decoded.username                                              //attach username to the socket 
      next()
    } catch (err) {
      next(new Error("Invalid token"))        //Socket.IO handles that error itself and rejects the connection, no express middleware here.
    }
  })



  // ─── On Connection ──────────────────────────────────────────────────────────────
  // Once the connection has established
  io.on("connection", (socket) => {                             //intakes socket(one connected user)                       
    const userId = socket.data._id.toString()                                     //getting user id (attached in middleware)
    console.log(`User connected: ${socket.data.username} (${userId})`)                

    // join personal room — used for direct notifications
    // every user has their own room named after their userId  
    // this way we don't have to send separate message/notification to all of their sockets(they might be logged in from different devices).   
    socket.join(userId)     //we simply send the notif/msg to the room and all their devices get them 

    // register event handlers
    chatHandler(io, socket)                          //contain a bunch of socket.on(...) calls, kinda like routes. On event, they have a callback function/event handler function. 
    notificationHandler(io, socket)                  //being executed, they register a bunch of handlers on that socket. 

    // ─── Online presence ───────────────────────────────────────────────────────
    // tell everyone this user is online   
    const sockets = onlineUserSockets.get(userId) ?? new Set<string>()
    const wasOffline = sockets.size === 0
    sockets.add(socket.id)
    onlineUserSockets.set(userId, sockets)

    // Send the full snapshot of currently online users to this newly connected socket
    socket.emit("onlineUsers", Array.from(onlineUserSockets.keys()))

    // Broadcast userOnline only on the user's first active connection
    if (wasOffline) {
      socket.broadcast.emit("userOnline", userId)
    }      //socket.broadcast.emit(...) sends to everyone except this socket,  
                                                     //socket.emit(...) sends only to this socket,  io.emit() sends to every socket. 

    // ─── Disconnect ────────────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      const activeSockets = onlineUserSockets.get(userId)
      if (!activeSockets) return

      activeSockets.delete(socket.id)
      if (activeSockets.size === 0) {
        onlineUserSockets.delete(userId)
        socket.broadcast.emit("userOffline", userId)      //tell everyone(except this socket) this user is offline
      }
    })
  })
}

// export io instance so services can emit events for all sockets(users)
export const getIO = (): SocketServer => {
  if (!io) throw new Error("Socket.io not initialized")           //makes sure we are not exporting an undefined type
  return io                                  
}