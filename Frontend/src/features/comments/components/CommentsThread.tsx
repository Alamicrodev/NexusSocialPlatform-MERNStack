import { useState } from 'react'
import { CommentItem } from './CommentItem'
import { CommentComposer } from './CommentComposer'
import { usePostComments } from '../hooks/useComments'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import type { Comment } from '../types'

// Shows comments list, used in comments modal and post page. 

export function CommentsThread({ postId, active = true, mobileScroll = false }: { postId: string; active?: boolean; mobileScroll?: boolean }) {
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null)
  const commentsQuery = usePostComments(postId, active)
  const comments = commentsQuery.data?.pages.flatMap((p) => p.comments) ?? []

  const sentinelRef = useIntersectionObserver({
    onIntersect: () => commentsQuery.fetchNextPage(),
    enabled: !!commentsQuery.hasNextPage && !commentsQuery.isFetchingNextPage,
  })

  return (
    <div className={`flex w-full min-w-0 flex-col ${mobileScroll ? 'h-auto md:h-full' : 'h-full'}`}>
      <div className={`px-3 py-2 ${mobileScroll ? 'md:min-h-0 md:flex-1 md:overflow-y-auto' : 'flex-1 overflow-y-auto'}`}>
        {commentsQuery.isLoading && <p className="py-4 text-center text-sm text-muted-foreground">Loading comments...</p>}
        {!commentsQuery.isLoading && comments.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No comments yet. Be the first to comment.</p>
        )}
        {comments.map((comment) => (
          <CommentItem key={comment._id} comment={comment} postId={postId} onReply={setReplyingTo} />
        ))}
        <div ref={sentinelRef} className="h-4" />
      </div>
      <CommentComposer
        postId={postId}
        replyingTo={replyingTo ? { comment: replyingTo, onCancel: () => setReplyingTo(null) } : undefined}
      />
    </div>
  )
}