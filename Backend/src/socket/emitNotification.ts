import { getIO } from "./socket"
import { INotification } from "../types/models.types"

export const emitNotification = (       //emit notification function 
  recipientId: string,                  //intakes recipientId and the notification 
  notification: INotification
): void => {
  try {
    const io = getIO()

    // emit to recipient's personal room, that's why we are using io to emit and not socket.emit. So we can emit to the room and not a single socket(one logged in user).
    // If you don't understand room? first understand socket.ts file 
    io.to(recipientId).emit("newNotification", {
      _id: notification._id.toString(),
      type: notification.type,
      sender: notification.sender?.toString() || "",
      post: notification.post?.toString(),
      comment: notification.comment?.toString(),
      createdAt: notification.createdAt,
    })
  } catch (err) {
    // socket might not be initialized in tests (the room may not exist)
    console.error("emitNotification error:", err)
  }
}