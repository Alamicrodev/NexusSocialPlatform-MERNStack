import { Download, FileText, MapPin, Trash } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Message } from "../types";
import { useDeleteMessage } from "../hooks/useMessages";
import { ChatAudioPlayer } from "./ChatAudioPlayer";

interface MessageBubbleProps {
  message: Message;
  conversationId: string; 
  isOwn: boolean;
}

// Self-contained fetch-as-blob download, mirroring the pattern described
// for posts' lib/downloadFile.ts (plain <a download> doesn't reliably
// force a filename cross-origin against Cloudinary). Duplicated here
// rather than imported since the actual export name/signature of that
// util isn't confirmed — point me at it and I'll swap this for the import.
async function downloadMedia(url: string, filename: string) {
  const res = await fetch(url);
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(blobUrl);
}

export function MessageBubble({ message, conversationId, isOwn }: MessageBubbleProps) {
  const borderTone = isOwn ? "border-primary-foreground/30" : "border-border";
  const deleteMessage = useDeleteMessage(conversationId)

  const deleteHandler = () => {
        if (confirm('Delete this Message?')) deleteMessage.mutate(message._id)
  }
  
  return (
    <div className={cn("flex group relative", isOwn ? "justify-end" : "justify-start", " gap-1 items-center")}>
       { isOwn && 
           <Button
             variant="ghost"
             size="icon"
             aria-label="Delete message"
             title="Delete message"
             className="hover:cursor-pointer opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100"
             onClick={deleteHandler}
           >
             <Trash className="text-muted-foreground transition-colors hover:text-destructive" /> 
          </Button>  
       }

      <div
        className={cn(
          "rounded-2xl px-3 py-2 text-sm", message.media?.type === "audio" ? "w-80 max-w-[85%] min-w-0" : "max-w-[75%]",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        )}
      >
        {message.media && (
          <div className="mb-1.5 overflow-hidden rounded-lg">
            {message.media.type === "image" && (
              <img
                src={message.media.url}
                alt=""
                className="max-h-64 w-full rounded-lg object-cover"
              />
            )}
            {message.media.type === "video" && (
              <video
                src={message.media.url}
                controls
                preload="metadata"
                className="max-h-64 w-full rounded-lg"
              />
            )}
            {message.media.type === "audio" && (
              <ChatAudioPlayer src={message.media.url} />
            )}
            {message.media.type === "document" && (
              <button
                type="button"
                onClick={() =>
                  downloadMedia(message.media!.url, message.media!.publicId)
                }
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm",
                  borderTone
                )}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="truncate">Document</span>
                <Download className="ml-auto h-3.5 w-3.5 shrink-0 opacity-70" />
              </button>
            )}
          </div>
        )}

        {message.location && (
           <a
            href={`https://www.google.com/maps?q=${message.location.lat},${message.location.lng}`}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "mb-1.5 flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm",
              borderTone
            )}
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span>View location</span>
          </a>
        )}

        {message.content && (
          <p className="whitespace-pre-wrap break-words">{message.content}</p> 
        )} 

        <span 
          className={cn(
            "mt-1 block text-[10px]",
            isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
          )}
        >
          {new Date(message.createdAt).toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}