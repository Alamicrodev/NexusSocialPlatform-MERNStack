import { useCallback, useEffect, useRef, useState } from "react";
import { useSocket } from "@/app/SocketProvider";
import { useConversationRoom } from "@/app/SocketProvider";

const TYPING_DEBOUNCE_MS = 2000; // pause length before auto-emitting stopTyping
const TYPING_TIMEOUT_MS = 4000; // fallback: clear "typing" if stopTyping is ever dropped



//user starts typing(handleTyping()) > emits "typing" > user stops typing(stopTyping()) > waits 2s > then emits "stopTyping". 
//returns handleTyping() and stopTyping();
export function useEmitTyping(conversationId: string) {
  const socket = useSocket();
  const {joinConversation, leaveConversation} = useConversationRoom()

  //join conversation room, and leave when use emit typing is not needed.
  useEffect( () => {
          joinConversation(conversationId);
          return () => {
            leaveConversation(conversationId)
          }
  }, [conversationId])

  //ref to setTimeout(), which triggers callsback to emit "stopTyping" after 2s. 
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);  

  
  //sends "stopTyping" emit. 
  //removes the setTimeout 
  const stopTyping = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);    
    socket?.emit("stopTyping", conversationId);   
  }, [socket, conversationId]);

  const handleTyping = useCallback(() => {
    socket?.emit("typing", conversationId);                             //user starts typing > emit typing 
    if (debounceRef.current) clearTimeout(debounceRef.current);         //if there is any previous timeout clear it 
    debounceRef.current = setTimeout(stopTyping, TYPING_DEBOUNCE_MS);   //emits stop typing after 2s
  }, [socket, conversationId, stopTyping]);

  //user starts typing > emits "typing" > user stops typing > waits 2s > then emits "stopTyping". 

  useEffect(() => {

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);   //if any timeout for stoptyping going on stop it
      stopTyping();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  return { handleTyping, stopTyping };
}



// onTypingEvent > sets isTyping(state) = true > onStopTypingEvent > sets isTyping = false
// if no onStopTypingEvent recieved > wait 4s > sets isTyping = false (through setTimeout callback) 
export function useTypingStatus(conversationId: string) {
  const socket = useSocket();
  const {joinConversation, leaveConversation} = useConversationRoom() 
  const [isTyping, setIsTyping] = useState(false);   //hook returns this 
  //holds ref to the timeout function, which will setTyping(false).       
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);  

  useEffect(() => {
    setIsTyping(false); //reset when switching conversations
  }, [conversationId, socket]);

  useEffect(() => {
    if (!socket) return;

    joinConversation(conversationId);


    //handles typing event, by setting isTyping = true 
    //resets the Timer to restart from 4s. 
    const handleTypingEvent = (payload: { conversationId: string; userId: string }) => {
      if (payload.conversationId !== conversationId) return;
      setIsTyping(true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);                     
      clearTimerRef.current = setTimeout(() => setIsTyping(false), TYPING_TIMEOUT_MS);   //sets isTyping(false) after 4s
    };

    //handles stopTyping event, by setting isTyping = false
    //clears the timer
    const handleStopTypingEvent = (payload: { conversationId: string; userId: string }) => {
      if (payload.conversationId !== conversationId) return;
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      setIsTyping(false);
    };

    socket.on("typing", handleTypingEvent);
    socket.on("stopTyping", handleStopTypingEvent);

    return () => {
      leaveConversation(conversationId)
      //clean up: remove event listeners on sockets and remove any timeouts.
      socket.off("typing", handleTypingEvent);                   
      socket.off("stopTyping", handleStopTypingEvent);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, [socket, conversationId]);

  return isTyping;
}










