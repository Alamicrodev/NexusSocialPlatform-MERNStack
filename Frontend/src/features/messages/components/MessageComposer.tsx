import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Paperclip, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendMessage } from "../hooks/useMessages";
import { LocationPicker } from "@/features/posts/components/LocationPicker";
import type { MessageLocation } from "../types";
import { useEmitTyping } from "../hooks/useTypingIndicator";


interface MessageComposerProps {
  conversationId: string;
}




export function MessageComposer({ conversationId }: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [location, setLocation] = useState<MessageLocation | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: sendMessage, isPending } = useSendMessage(conversationId);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
    setMediaFile(file);
    setMediaPreviewUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const clearMedia = () => {
    if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
    setMediaFile(null);
    setMediaPreviewUrl(null);
  };

  const {handleTyping} = useEmitTyping(conversationId)


  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if ((!trimmed && !mediaFile && !location) || isPending) return;

    sendMessage(
      {
        content: trimmed || undefined,
        media: mediaFile ?? undefined,
        location: location ?? undefined,
      },
      {
        onSuccess: () => {
          setContent("");
          clearMedia();
          setLocation(null);
        },
      }
    );
  };

  const canSend = (content.trim() || mediaFile || location) && !isPending;

  return (
    <div className="border-t">
      {(mediaPreviewUrl || location) && (
        <div className="flex items-center gap-2 px-3 pt-2">
          {mediaPreviewUrl && (
            <div className="relative">
              {mediaFile?.type.startsWith("image/") ? (
                <img
                  src={mediaPreviewUrl}
                  alt=""
                  className="h-14 w-14 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-md border px-1 text-center text-[10px] leading-tight">
                  {mediaFile?.name}
                </div>
              )}
              <button
                type="button"
                onClick={clearMedia}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground p-0.5 text-background hover:cursor-pointer"
                aria-label="Remove attachment"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {location && (
              <div className="max-w-[200px]">
              <LocationPicker variant="message"  location={location} onLocationChange={setLocation} />
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-1 p-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hover:cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach media"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        
        {!location && <LocationPicker variant="message" location={location} onLocationChange={setLocation} />}

        <Input
          value={content}
          onChange={(e) => {
             setContent(e.target.value)    
             handleTyping();                //debounce + auto stop is handled internally        

          }}
          placeholder="Message…"
          className="flex-1"
        />
        
        <Button type="submit" size="icon" disabled={!canSend} className="hover:cursor-pointer">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}