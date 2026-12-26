import { Fragment, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { format, isSameDay, isThisYear, isToday, isYesterday } from "date-fns";
import { ArrowLeft, MoreHorizontal, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/app/hooks";
import { useIsUserOnline } from "@/app/SocketProvider";
import { useConversation } from "../hooks/useConversations";
import { useMessages, useMarkMessagesAsRead } from "../hooks/useMessages";
import { MessageBubble } from "./MessageBubble";
import { MessageComposer } from "./MessageComposer";
import { useTypingStatus } from "../hooks/useTypingIndicator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";


interface ChatThreadProps {
  conversationId: string;
}

function formatChatDateLabel(date: Date): string {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy");
}

//a single chat thread
export function ChatThread({ conversationId }: ChatThreadProps) {
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.user);
  const currentUserId = currentUser?._id;


  //find the other participant by getting conversation data.  (will need update incase of a future group conversation)
  const { data: conversation } = useConversation(conversationId);
  const otherParticipant = conversation?.participants.find(  //finds one 
    (p) => p._id !== currentUserId   //the user other than the current user. 
  );
  const isOnline = useIsUserOnline(otherParticipant?._id);

  
  //get messages in the conversation
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(conversationId);
  // Messages are already oldest→newest in each page internally (per the backend).
  // But pages themselves arrive newest-page-first (page 1 = most recent messages),
  // so reverse the PAGE order, then flatten.
  const messages = useMemo(() => {
    if (!data) return [];
    const all = [...data.pages].reverse().flatMap((page) => page.messages);  //through reverse: [page1, page2] becomes [page2, page1] with each page having oldest to newest > it all renders cleanly one by one on the ui. 
    const seen = new Set<string>();
    return all.filter((m) => {
      if (!m._id || seen.has(m._id)) return false;
      seen.add(m._id);
      return true;
    });
  }, [data]);

  
  //hook to mark messages (in this conversation) as read 
  //reruns whenver the messages length changes (on new message bcz its read??? chat is open XD)
  const { mutate: markAsRead } = useMarkMessagesAsRead(conversationId);
  useEffect(() => {
    markAsRead(); //mutate function
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, messages[messages.length - 1]?._id]);


  //hook to return typing[true/false] (incase the other user is typing) 
  const typing = useTypingStatus(conversationId); 


  //Most of the stuff below is related to auto scrolling
  const scrollRef = useRef<HTMLDivElement>(null);   //scrollable container div 
  const isFirstLoad = useRef(true);                 //true until the very first scroll, then false forever.
  const bottomRef = useRef<HTMLDivElement>(null);   //an empty marker <div> sitting at the very end of the message list, used as a scroll target
  const lastMessageIdRef = useRef<string | null>(null);  //remembers the id of whatever was the newest message the last time this effect ran
  const prevScrollHeightRef = useRef(0);            //remembers content height right before "load older" fetches, so we can restore position after it renders
   
   //is user close to the bottom (we need this info later below)
  const isNearBottom = () => {              
    const el = scrollRef.current;
    if (!el) return true;
    const threshold = 150; // px from bottom counts as "near"
    return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  };
   
    //to scroll user to the bottom, whenever the user is close to the bottom (we don't want them up and pushed down to bottom lol)
    //runs only when a new message or when the other user is typing. 
    useEffect(() => {
      if (messages.length === 0) return;  //nothing to do if theres no messages

      const newestMessage = messages[messages.length - 1]; //the newest message. 
      const isNewestMessageChangedOrTyping = (newestMessage._id !== lastMessageIdRef.current) || typing;  //true false, either there is a newMessage or the other user is typing.

      if (isFirstLoad.current) {               //if first render(mount)
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });  //scroll to the bottom (yes its confusing lol)
        isFirstLoad.current = false;           //don't need this happening on every re-render, so now marked false
      } else if (isNewestMessageChangedOrTyping && isNearBottom()) {
        // only scroll on (new message/typing) if is already near the bottom
        // don't yank someone scrolled up reading history just because a new message came in.
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }

      // updating the lastMessageIdRef (on next re-render when messages length changes, we use it to compare if the last message changed)
      lastMessageIdRef.current = newestMessage._id;
      }, [messages.length, typing]);


    // Infinite-scroll-up for older messages: fire fetchNextPage when the user
    // scrolls near the top themselves, instead of requiring a button click.
    useEffect(() => {
      const el = scrollRef.current;
      if (!el) return;

      const handleScroll = () => {
        if (el.scrollTop < 100 && hasNextPage && !isFetchingNextPage) {   //when distance from top is less than 100px 
          // remember the total content height BEFORE older messages get prepended,
          // so we can offset scrollTop afterward and avoid a visual jump.
          prevScrollHeightRef.current = el.scrollHeight;    //total height of all content, before older messages loaded.
          fetchNextPage();
        }
      };

      el.addEventListener("scroll", handleScroll);
      return () => el.removeEventListener("scroll", handleScroll);
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    // After older messages are prepended and the DOM grows, restore the
    // scroll position so the message the user was looking at. 
    // The view stays fixed in place instead of the view snapping to the top or bottom.
    useEffect(() => {
      const el = scrollRef.current;
      if (!el || prevScrollHeightRef.current === 0) return;

      const newScrollHeight = el.scrollHeight;    //total height of all content, after older messages loaded.
      el.scrollTop = newScrollHeight - prevScrollHeightRef.current;
      prevScrollHeightRef.current = 0;
    }, [messages.length]);


  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
      <div className="sticky top-0 z-10 flex min-h-[72px] shrink-0 items-center gap-3 border-b border-border/70 bg-card px-4 py-3 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden hover:cursor-pointer"
          onClick={() => navigate("/messages")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>


        {otherParticipant ? (
          <>
            <button type="button" aria-label={`View @${otherParticipant.username}'s profile`} onClick={() => navigate(`/u/${otherParticipant.username}`)} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Avatar className="h-9 w-9">
              <AvatarImage
                src={otherParticipant.profilePicture}
                alt={otherParticipant.username}
              />
              <AvatarFallback>
                {otherParticipant.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar></button>
            <div className="flex flex-col">
              <button type="button" className="text-left text-sm font-semibold leading-tight text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => navigate(`/u/${otherParticipant.username}`)}>{otherParticipant.username}</button>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span aria-hidden="true" className={"h-2 w-2 shrink-0 rounded-full " + (isOnline ? "bg-emerald-500" : "bg-muted-foreground/40")} />{isOnline ? "Online" : "Offline"}</span>
            </div>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger aria-label="Conversation options" className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <MoreHorizontal className="h-5 w-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl">
                <DropdownMenuItem render={<Link to={`/u/${otherParticipant.username}`} />}><UserRound className="h-4 w-4" /> View profile</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <Skeleton className="h-9 w-32" />
        )}
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-background px-4 sm:px-6">
        <div className="flex flex-col gap-4 py-5 sm:py-6">
          {isFetchingNextPage && (
            <div className="flex justify-center pb-2">
              <span className="text-sm text-muted-foreground">Loading older messages…</span>
            </div>
          )}

          {isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className={i % 2 === 0 ? "ml-auto h-8 w-40" : "h-8 w-48"}
                />
              ))}
            </div>
          )}

          {isError && (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Couldn't load this conversation. Try again.
            </p>
          )}

          {messages.map((message, index) => {
            const msgDate = new Date(message.createdAt);
            const prevDate = index > 0 ? new Date(messages[index - 1].createdAt) : null;
            const showDateDivider = !prevDate || !isSameDay(msgDate, prevDate);

            return (
              <Fragment key={message._id}>
                {showDateDivider && (
                  <div className="my-2 flex justify-center">
                    <span className="rounded-full border border-border/70 bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground">
                      {formatChatDateLabel(msgDate)}
                    </span>
                  </div>
                )}
                <MessageBubble
                  message={message}
                  conversationId={conversationId}
                  sender={otherParticipant}
                  isOwn={message.sender === currentUserId}
                />
              </Fragment>
            );
          })}
          
          {typing && 
               <span className="text-sm font-light" > {otherParticipant!.username} is typing...</span>  
          }
           
           <div ref={bottomRef} />

        </div>
      </div>

      <MessageComposer conversationId={conversationId} />
    </div>
  );
}
