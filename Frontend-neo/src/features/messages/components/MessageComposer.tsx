import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Image, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendMessage } from "../hooks/useMessages";
import { LocationPicker } from "@/features/posts/components/LocationPicker";
import type { MessageLocation } from "../types";
import { useEmitTyping } from "../hooks/useTypingIndicator";
import { VoiceRecorder } from "./VoiceRecorder";


interface MessageComposerProps {
  conversationId: string;
}




export function MessageComposer({ conversationId }: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [location, setLocation] = useState<MessageLocation | null>(null);
  const [recording, setRecording] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: sendMessage, isPending } = useSendMessage(conversationId);

  // Release the local preview URL when the attachment changes or the composer unmounts.
  useEffect(() => () => { if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl); }, [mediaPreviewUrl]);

  const attachFile = (file: File) => {
    setMediaFile(file);
    setMediaPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    attachFile(file);
    e.target.value = "";
  };

  const clearMedia = () => {
    setMediaFile(null);
    setMediaPreviewUrl(null);
  };

  const {handleTyping} = useEmitTyping(conversationId)


  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if ((!trimmed && !mediaFile && !location) || isPending || recording) return;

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

  const canSend = (content.trim() || mediaFile || location) && !isPending && !recording;

  return (
    <div className="shrink-0 border-t border-border/70 bg-card">
      {(mediaPreviewUrl || location) && (
        <div className="flex items-center gap-2 px-3 pt-2">
          {mediaPreviewUrl && (
            <div className="relative">
              {mediaFile?.type.startsWith("image/") ? (
                <img
                  src={mediaPreviewUrl}
                  alt=""
                  className="h-14 w-14 rounded-xl object-cover"
                />
              ) : mediaFile?.type.startsWith("audio/") ? (
                <audio src={mediaPreviewUrl} controls className="w-64 max-w-[75vw]" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border px-1 text-center text-[10px] leading-tight">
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

      <form onSubmit={handleSubmit} className="flex items-center gap-2 px-3 py-3 sm:px-4">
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
          className="h-10 w-10 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => fileInputRef.current?.click()}
          disabled={recording || isPending}
          aria-label="Attach media"
        >
          <Image className="h-5 w-5" />
        </Button>
        
        {!location && <LocationPicker variant="message" location={location} onLocationChange={setLocation} />}

        <VoiceRecorder disabled={!!mediaFile || isPending} onRecorded={attachFile} onRecordingChange={setRecording} />

        <Input
          value={content}
          onChange={(e) => {
             setContent(e.target.value)    
             handleTyping();                //debounce + auto stop is handled internally        

          }}
          placeholder="Message…"
          className="h-10 min-w-0 flex-1 rounded-xl border-border/70 bg-muted/35 px-4 text-sm"
        />
        
        <Button type="submit" size="sm" disabled={!canSend} className="min-h-10 gap-2 rounded-xl px-4 font-semibold"><Send className="h-4 w-4" />Send</Button>
      </form>
    </div>
  );
}
