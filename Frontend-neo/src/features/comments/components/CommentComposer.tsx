import { useState } from 'react'
import { Send, X, Image as ImageIcon } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Lock } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { MentionInput } from '@/components/shared/MentionInput'
import { useCreateComment } from '../hooks/useCreateComment'
import { cn } from '@/lib/utils'
import type { UserSearchResult } from '@/features/users/types'
import type { Comment } from '../types'


interface CommentComposerProps {
  postId: string
  replyingTo?: { comment: Comment; onCancel: () => void }
}

//used to create comments

export function CommentComposer({ postId, replyingTo }: CommentComposerProps) {
  const [text, setText] = useState('')
  const [taggedUsers, setTaggedUsers] = useState<UserSearchResult[]>([])
  const [file, setFile] = useState<File | null>(null)
  const createComment = useCreateComment(postId)
  const currentUser = useAppSelector((s) => s.auth.user)
  const canAttachMedia = (currentUser?.permissions.includes('comment:media') || currentUser?.role === 'admin') ?? false

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0])
  }

  const handleSubmit = () => {
    if (!text.trim() && !file) return

    const parentId = replyingTo ? (replyingTo.comment.parent ?? replyingTo.comment._id) : undefined
    const replyToUserId = replyingTo ? replyingTo.comment.author._id : undefined


    createComment.mutate(
      {
        postId,
        text,
        taggedUsers: taggedUsers.map((u) => u._id),
        media: file ?? undefined,
        parent: parentId,
        replyToUser: replyToUserId,
      },
      {
        onSuccess: () => {
          setText('')
          setTaggedUsers([])
          setFile(null)
          replyingTo?.onCancel()
        },
      }
    )
  }

  return (
    <div className="w-full min-w-0 border-t bg-card p-3">
      {replyingTo && (
        <div className="mb-2 flex items-center justify-between rounded-xl bg-muted px-2 py-1 text-xs text-muted-foreground">
          Replying to @{replyingTo.comment.author.username}
          <button onClick={replyingTo.onCancel} className="rounded-full p-0.5 hover:bg-muted-foreground/20">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {file && (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-muted px-2 py-1 text-xs">
          <span className="flex-1 truncate">{file.name}</span>
          <button onClick={() => setFile(null)}>
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 items-end gap-2">
          <Tooltip>
            <TooltipTrigger render={<label className={cn(
                'p-1.5',
                canAttachMedia ? 'cursor-pointer text-muted-foreground hover:text-foreground' : 'cursor-not-allowed text-muted-foreground/40'
            )} />}>
                {canAttachMedia ? <ImageIcon className="h-5 w-5 hover:cursor-pointer" /> : <Lock className="h-5 w-5" />}
                <input
                type="file"
                accept="image/*,video/*,audio/*"
                onChange={handleFileSelect}
                disabled={!canAttachMedia}
                className="hidden"
                />
            </TooltipTrigger>
            {!canAttachMedia && (
                <TooltipContent>
                <p className="text-xs">Unlock media in comments after 5 successful referrals</p>
                </TooltipContent>
            )}
        </Tooltip>

        <div className="min-w-0 flex-1">
          <MentionInput
            value={text}
            onValueChange={setText}
            taggedUsers={taggedUsers}
            onTaggedUsersChange={setTaggedUsers}
            placeholder={replyingTo ? `Reply to @${replyingTo.comment.author.username}...` : 'Add a comment...'}
            dropdownPosition="top"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={createComment.isPending || (!text.trim() && !file)}
          className="rounded-full p-2 text-foreground hover:cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" 
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
