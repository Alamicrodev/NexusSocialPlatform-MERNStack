import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MoreHorizontal, Trash2, Pencil, Flag } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { useIsUserOnline } from '@/app/SocketProvider'
import { RichText } from '@/components/shared/RichText'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { ReportModal } from '@/features/reports/components/ReportModal'
import { useToggleCommentLike } from '../hooks/useLikeComment'
import { useDeleteComment } from '../hooks/useDeleteComment'
import { useUpdateComment } from '../hooks/useUpdateComment'
import { CommentReplies } from './CommentReplies'
import { cn } from '@/lib/utils'
import type { Comment } from '../types'

interface CommentItemProps {
  comment: Comment
  postId: string
  onReply: (comment: Comment) => void
}


// A single comment row, with inline reply-expansion

export function CommentItem({ comment, postId, onReply }: CommentItemProps) {
  const currentUser = useAppSelector((s) => s.auth.user)
  const isAuthorOnline = useIsUserOnline(comment.author._id)
  const toggleLike = useToggleCommentLike(comment._id, comment.isLiked)
  const deleteComment = useDeleteComment(postId)
  const updateComment = useUpdateComment(postId)

  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.text)
  const [reportOpen, setReportOpen] = useState(false)
  const [showReplies, setShowReplies] = useState(false)

  const isOwnComment = currentUser?._id === comment.author._id
  const canDelete = currentUser && (isOwnComment || ['admin', 'moderator'].includes(currentUser.role))
  const canEdit = isOwnComment
  const canReport = currentUser && !isOwnComment

  const handleDelete = () => {
    if (confirm('Delete this comment?')) deleteComment.mutate(comment)
  }

  const handleSaveEdit = () => {
    updateComment.mutate(
      { comment, text: editText },
      { onSuccess: () => setIsEditing(false) }
    )
  }

  return (
    <div className="flex gap-2 py-2">
      <Link to={`/u/${comment.author.username}`} className="shrink-0">
        <div className="relative">
          <Avatar className="h-7 w-7">
            <AvatarImage src={comment.author.profilePicture} alt={comment.author.username} />
            <AvatarFallback>{comment.author.username[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          {isAuthorOnline && (
            <span
              aria-label="Online"
              className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background"
            />
          )}
        </div>
      </Link>

      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-baseline gap-1.5">
              <Link to={`/u/${comment.author.username}`} className="text-sm font-medium">
                {comment.author.username}
              </Link>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>

            {isEditing ? (
              <div className="mt-1 space-y-1.5">
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="min-h-16 text-sm"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveEdit} disabled={updateComment.isPending}>
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <RichText text={comment.text} className="whitespace-pre-wrap text-sm" />
            )}

            {comment.media && (
              <img src={comment.media.url} alt="" className="mt-1.5 max-h-48 rounded-md object-cover" />
            )}

            <div className="mt-1 flex items-center gap-3">
              <button
                onClick={() => toggleLike.mutate()}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:cursor-pointer"
                disabled={!currentUser}
              >
                <Heart className={cn('h-3.5 w-3.5', comment.isLiked && 'fill-red-500 text-red-500')} />
                {comment.likesCount > 0 && comment.likesCount}
              </button>

              {currentUser && (
                <button onClick={() => onReply(comment)} className="text-xs font-medium text-muted-foreground hover:text-foreground hover:cursor-pointer">
                  Reply
                </button>
              )}
            </div>

            {comment.repliesCount > 0 && !showReplies && (
              <button
                onClick={() => setShowReplies(true)}
                className="mt-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:cursor-pointer"
              >
                View {comment.repliesCount} {comment.repliesCount === 1 ? 'reply' : 'replies'}
              </button>
            )}

            {showReplies && (
              <CommentReplies
                commentId={comment._id}
                postId={postId}
                onReply={onReply}
                onHide={() => setShowReplies(false)}
              />
            )}
          </div>

          {(canEdit || canDelete || canReport) && !isEditing && (
            <DropdownMenu>
              <DropdownMenuTrigger className="rounded-full p-1 hover:bg-muted hover:cursor-pointer">
                <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit && (
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Pencil className="mr-2 h-3.5 w-3.5" />
                    Edit
                  </DropdownMenuItem>
                )}
                {canReport && (
                  <DropdownMenuItem onClick={() => setReportOpen(true)}>
                    <Flag className="mr-2 h-3.5 w-3.5" />
                    Report
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-3.5 w-3.5" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {canReport && <ReportModal type="comment" targetId={comment._id} open={reportOpen} onOpenChange={setReportOpen} />}
    </div>
  )
}