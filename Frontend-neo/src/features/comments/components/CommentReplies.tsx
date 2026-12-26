import { CommentItem } from './CommentItem'
import { useCommentReplies } from '../hooks/useComments'

interface CommentRepliesProps {
  commentId: string
  postId: string
  onReply: (comment: import('../types').Comment) => void
  onHide: () => void
}

//Comment Replies, fetched on demand.
//used in CommentItem.tsx 

export function CommentReplies({ commentId, postId, onReply, onHide }: CommentRepliesProps) {
  const repliesQuery = useCommentReplies(commentId, true)
  const replies = repliesQuery.data?.pages.flatMap((p) => p.comments) ?? []

  return (
    <div className="mt-2 space-y-1 border-l-2 border-border pl-3">
      {repliesQuery.isLoading && <p className="text-xs text-muted-foreground">Loading replies...</p>}

      {replies.map((reply) => (
        <CommentItem key={reply._id} comment={reply} postId={postId} onReply={onReply} />
      ))}

      {repliesQuery.hasNextPage && (
        <button
          onClick={() => repliesQuery.fetchNextPage()}
          className="text-xs font-medium text-muted-foreground hover:cursor-pointer hover:text-foreground"
        >
          {repliesQuery.isFetchingNextPage ? 'Loading...' : 'View more replies'}
        </button>
      )}

      <button onClick={onHide} className="block text-xs font-medium text-muted-foreground hover:text-foreground hover:cursor-pointer">
        Hide replies
      </button>
    </div>
  )
}