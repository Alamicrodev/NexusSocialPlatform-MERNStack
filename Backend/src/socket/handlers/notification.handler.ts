import { Server as SocketServer, Socket } from "socket.io"
import { ServerToClientEvents, ClientToServerEvents, SocketData } from "../../types/socket.types"

export const notificationHandler = (
  io: SocketServer<ClientToServerEvents, ServerToClientEvents, {}, SocketData>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents, {}, SocketData>
): void => {
  // notification delivery is handled by emitNotification utility
  // this handler is here for future notification specific socket events
  // e.g. user marking notifications as read in real time
  // otherwise there is not need for this :)
}