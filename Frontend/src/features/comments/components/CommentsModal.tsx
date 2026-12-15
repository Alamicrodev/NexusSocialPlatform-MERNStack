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
        className="flex h-[88vh] !w-[90vw] !max-w-5xl  flex-col overflow-hidden rounded-md p-0 md:flex-row"
      >
        <div className="overflow-y-auto border-b md:w-[55%] md:border-b-0 md:border-r">
            <PostCard post={post} variant="inModal" />
        </div>

        <div className="flex overflow-hidden  md:w-[45%]">
            <CommentsThread postId={post._id} active={open} />
        </div>

          
       
      </DialogContent>
    </Dialog>
  )
}