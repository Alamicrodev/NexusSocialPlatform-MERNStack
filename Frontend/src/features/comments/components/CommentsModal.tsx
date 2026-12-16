import { Dialog, DialogContent } from '@/components/ui/dialog'
import { PostCard } from '@/features/posts/components/PostCard'
import { CommentsThread } from './CommentsThread'
import type { Post } from '@/features/posts/types'


// shows the PostCard along with Comments, in a pop up Modal.  

interface CommentsModalProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommentsModal({ post, open, onOpenChange }: CommentsModalProps) {

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="!h-[90dvh] !w-[96vw] !max-w-5xl !gap-0 flex flex-col overflow-y-auto overflow-x-hidden rounded-md p-0 sm:!w-[90vw] md:!h-[88vh] md:flex-row md:overflow-hidden"
      >
        {/* On phones, let the post flow above comments inside the modal's single scroll area. */}
        <div className="w-full min-w-0 shrink-0 overflow-x-hidden border-b md:h-full md:w-1/2 md:border-b-0 md:border-r">
            <PostCard post={post} variant="inModal" />
        </div>

        {/* Give comments the entire second desktop column; on phones it follows the post. */}
        <div className="w-full min-w-0 md:h-full md:min-h-0 md:w-1/2 md:flex-1 md:basis-0 md:overflow-hidden">
            <CommentsThread postId={post._id} active={open} mobileScroll />
        </div>

          
       
      </DialogContent>
    </Dialog>
  )
}
