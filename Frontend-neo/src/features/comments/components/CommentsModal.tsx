import { MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PostCard } from "@/features/posts/components/PostCard";
import { CommentsThread } from "./CommentsThread";
import type { Post } from "@/features/posts/types";

interface CommentsModalProps {
  post: Post;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommentsModal({ post, open, onOpenChange }: CommentsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!h-[90dvh] !w-[96vw] !max-w-6xl !gap-4 flex flex-col overflow-x-hidden overflow-y-auto !bg-transparent !p-0 !ring-0 sm:!w-[90vw] md:!h-[88vh] md:flex-row md:overflow-hidden"
      >
        <div className="sticky top-0 z-30 flex h-11 shrink-0 items-center justify-end bg-background/95 px-1 backdrop-blur md:absolute md:right-3 md:top-3 md:h-9 md:bg-transparent md:px-0">
          <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label="Close post and comments" />}>
            <X className="h-4 w-4" />
          </DialogClose>
        </div>
        <div className="w-full min-w-0 shrink-0 rounded-2xl md:h-full md:min-h-0 md:flex-1 md:basis-0 md:overflow-y-auto">
          <PostCard post={post} variant="inModal" />
        </div>
        <section aria-label="Comments" className="flex min-h-[360px] w-full min-w-0 shrink-0 flex-col overflow-visible rounded-2xl border border-border/75 bg-card text-card-foreground shadow-sm md:h-full md:min-h-0 md:flex-1 md:basis-0 md:overflow-hidden">
          <header className="flex min-h-14 items-center gap-2 border-b border-border/70 px-4 py-3">
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
            <DialogTitle className="text-sm font-semibold">Comments ({post.commentsCount})</DialogTitle>
          </header>
          <div className="md:min-h-0 md:flex-1 md:overflow-hidden">
            <CommentsThread postId={post._id} active={open} mobileScroll />
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
