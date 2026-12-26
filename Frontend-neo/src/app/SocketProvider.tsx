import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { Socket } from 'socket.io-client'
import { useQueryClient } from '@tanstack/react-query'
import { useAppSelector } from './hooks'
import { createSocket } from '@/lib/socket'
import { handleNewMessage, handleNewMessageNotification } from '@/features/messages/socket/messageSocketHandlers'


//provides socketContext all over the app


const SocketContext = createContext<Socket | null>(null)  //This generic sets the type of value you store in this context. 
                                                          //It intakes this dataType as value to store,
                                                          //It also returns the same datatype when useContext(SocketContext) is called. 

// simple wrapper to create the useSocket() hook.                                                        
export function useSocket() {
  return useContext(SocketContext)
}



// Separate from SocketContext on purpose.
// useSocket() keeps returning the raw socket unchanged for existing consumers.
// This context creates join/leave helpers that both emit the socket event AND record membership in a ref(see actual function definitions below),
// so handleNewMessageNotification can check "is the user currently looking
// at this conversation" without needing router access inside SocketProvider.
// if they are already in the coversation, we don't update the unread count.
interface ConversationRoomApi {
  joinConversation: (conversationId: string) => void
  leaveConversation: (conversationId: string) => void
}

const ConversationRoomContext = createContext<ConversationRoomApi>({
  joinConversation: () => {},
  leaveConversation: () => {},
})

export function useConversationRoom() {
  return useContext(ConversationRoomContext)
}

const EMPTY_ONLINE_USERS = new Set<string>()
const OnlineUsersContext = createContext<Set<string>>(EMPTY_ONLINE_USERS)

export function useOnlineUsers() {
  return useContext(OnlineUsersContext)
}

export function useIsUserOnline(userId?: string) {
  const onlineUsers = useOnlineUsers()
  return !!userId && onlineUsers.has(userId)
}




//socketProvider: createsSocket connection, and then provides it to all the children as context. 
//It also reruns(disconnect previous, new connection) every time access token is removed or changed. 
//Must be below auth and queryclient provider. 
export function SocketProvider({ children }: { children: React.ReactNode }) {
  const accessToken = useAppSelector((s) => s.auth.accessToken)  //from redux
  const queryClient = useQueryClient()  //tanstack queryClient to invalidate Queries.               
  const socketRef = useRef<Socket | null>(null)  //maintains ref across re-renders. 
  const activeConversationIdsRef = useRef<Set<string>>(new Set())  //stores a set of active conversations.
  const [, forceUpdate] = useState(0) // re-render consumers once socketRef.current is actually set/changed
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(() => new Set())


  const joinConversation = (conversationId: string) => {
    socketRef.current?.emit('joinConversation', conversationId)       //joins a conversation room.
    activeConversationIdsRef.current.add(conversationId)              //adds the conversation room id to the set. 
  }

  const leaveConversation = (conversationId: string) => {
    socketRef.current?.emit('leaveConversation', conversationId)     //leaves a conversation room 
    activeConversationIdsRef.current.delete(conversationId)          //removes the conversation room id from the set.  
  }


  useEffect(() => {
    if (!accessToken) {
      socketRef.current?.disconnect()
      socketRef.current = null
      activeConversationIdsRef.current.clear()
      forceUpdate((n) => n + 1)  //updating state var to force re-render children (only those which use this context)
      return
    }


    const socket = createSocket(accessToken)
    socket.connect()
    socketRef.current = socket
    forceUpdate((n) => n + 1)  

    
    // on a newNotification: invalidate marks data as stale for these queries so they are refetched (only if active)
    socket.on('newNotification', () => {  //invalidate queries so it refetches 
      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'], refetchType: 'active' })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] })
    })

    
    // on a newMessage: 
    // emitted by server to the conversation room 
    socket.on('newMessage', (payload) => {
      handleNewMessage(queryClient, payload)
    })

    // on a newMessageNotification 
    // emitted by server to the personal room for unread count update.
    socket.on('newMessageNotification', (payload) => {
      handleNewMessageNotification(queryClient, payload, (conversationId) =>
        activeConversationIdsRef.current.has(conversationId)
      )
    })

    // Online presence events
    socket.on('onlineUsers', (userIds: string[]) => {
      setOnlineUsers(new Set(userIds))
    })

    socket.on('userOnline', (userId: string) => {
      setOnlineUsers((prev) => {
        if (prev.has(userId)) return prev
        const next = new Set(prev)
        next.add(userId)
        return next
      })
    })

    socket.on('userOffline', (userId: string) => {
      setOnlineUsers((prev) => {
        if (!prev.has(userId)) return prev
        const next = new Set(prev)
        next.delete(userId)
        return next
      })
    })

    return () => {
      socket.disconnect()   //on unmount or when the useEffect needs to run again, because accessToken or queryClient changed.
    }
  }, [accessToken, queryClient]) //queryClient never really changes added it only because of the rule: external variables must always be put in dependents array. 

  const activeOnlineUsers = accessToken ? onlineUsers : EMPTY_ONLINE_USERS

  return <SocketContext.Provider value={socketRef.current}>
           <ConversationRoomContext.Provider value={{ joinConversation, leaveConversation }}>
             <OnlineUsersContext.Provider value={activeOnlineUsers}>
               {children}
             </OnlineUsersContext.Provider>
           </ConversationRoomContext.Provider>
         </SocketContext.Provider>
}


//we are providing this as context because children will use this to emit information over the socket like: 
//socket.emit("typing", { chatId })          // "user is typing..." indicator
// socket.emit("joinRoom", { chatId })        // subscribe to a specific chat room
// socket.emit("markAsRead", { messageId })   // instant read-receipt, no HTTP round-trip needed
// I don't remember, all of this are actually how our backend made it its just an example. 