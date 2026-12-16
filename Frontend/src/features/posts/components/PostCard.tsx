import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle, Trash2, Pencil, Flag, MoreHorizontal } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { useIsUserOnline } from '@/app/SocketProvider'
import { useToggleLike } from '../hooks/useLikePost'
import { useDeletePost } from '../hooks/useDeletePost'
import { EditPostModal } from './EditPostModal'
import { PostMediaCarousel } from './PostMediaCarousel'
import { PostDocumentList } from './PostDocumentList'
import { PostLocationCard } from './PostLocationCard'
import { AudioPlayer } from './AudioPlayer'
import { RichText } from '@/components/shared/RichText'
import { ReportModal } from '@/features/reports/components/ReportModal'
import { CommentsModal } from '@/features/comments/components/CommentsModal'
import type { Post } from '../types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface PostCardProps {
  post: Post
  variant?: 'feed' | 'inModal' // inModal: comment button is inert, since we're already viewing them
}

export function PostCard({ post, variant = 'feed'}: PostCardProps) {
  const currentUser = useAppSelector((s) => s.auth.user)
  const isAuthorOnline = useIsUserOnline(post.author._id)
  const toggleLike = useToggleLike(post._id, post.isLiked)
  const deletePost = useDeletePost()
  
  
  //state to track if edit or report modal is open
  const [editOpen, setEditOpen] = useState(false)   
  const [reportOpen, setReportOpen] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)

  const isOwnPost = currentUser?._id === post.author._id
  const canDelete = currentUser && (isOwnPost || ['admin', 'moderator'].includes(currentUser.role))
  const canEdit = isOwnPost
  const canReport = currentUser && !isOwnPost

  const visualMedia = post.media.filter((m) => m.type === 'image' || m.type === 'video')
  const audioMedia = post.media.filter((m) => m.type === 'audio')
  const documents = post.media.filter((m) => m.type === 'document')

  const handleDelete = () => {
    if (confirm("Delete this post? This can't be undone.")) {   //confirm is browser's built in confirmation dialog. 
      deletePost.mutate(post._id)   
    }
  }

  return (
    <article className={`w-full min-w-0 overflow-hidden rounded-md ${variant == "feed" ? 'border' : ''} bg-card text-card-foreground`}>
      <header className="flex items-center justify-between p-3">
        <Link to={`/u/${post.author.username}`} className="flex items-center gap-2">
          <div className="relative shrink-0">
            <Avatar className="h-8 w-8">
              <AvatarImage src={post.author.profilePicture} alt={post.author.username} />
              <AvatarFallback>{post.author.username[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            {isAuthorOnline && (
              <span
                aria-label="Online"
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card"
              />
            )}
          </div>
          <div>
            <p className="text-sm font-medium">{post.author.username}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}   {/* calculates how long ago the post was created */}
            </p>
          </div>
        </Link>

        {(canEdit || canDelete || canReport) && (
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full p-1.5 hover:bg-muted hover:cursor-pointer">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canEdit && (
                <DropdownMenuItem className="hover:cursor-pointer" onClick={() => setEditOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {canReport && (
                <DropdownMenuItem className="hover:cursor-pointer" onClick={() => setReportOpen(true)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Report
                </DropdownMenuItem>
              )}
              {canDelete && (
                <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive hover:cursor-pointer">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>

      
      {/* using our RichText component so it makes tags and mentions clickable */}
      {/* also it takes class because we need text whitespace different depending on comment or post  */}
      {post.text && <RichText text={post.text} className="whitespace-pre-wrap px-3 pb-3 text-sm" />}


      <PostMediaCarousel media={visualMedia} compact={variant === 'inModal'} />

      {audioMedia.map((audio) => (
        <AudioPlayer key={audio.publicId} src={audio.url} />   //audio player for each audio file.
       ))}
      <PostDocumentList documents={documents} />

      {post.location && <PostLocationCard location={post.location} />}

      <footer className="flex items-center gap-4 p-3">
        <button
          onClick={() => toggleLike.mutate()}
          className="flex items-center gap-1.5 hover:cursor-pointer text-sm text-muted-foreground hover:text-foreground"
          disabled={false}
        >
          <Heart className={cn('h-5 w-5', post.isLiked && 'fill-red-500 text-red-500')} />
          {post.likesCount > 0 && post.likesCount}
        </button>

          {/* Comment button only works if in feed */}
          {variant === 'feed' ? (
            <button onClick={() => setCommentsOpen(true)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:cursor-pointer">
              <MessageCircle className="h-5 w-5" />
              {post.commentsCount > 0 && post.commentsCount}
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MessageCircle className="h-5 w-5" />
              {post.commentsCount > 0 && post.commentsCount}
            </span>
          )}

      </footer>

      {canEdit && <EditPostModal post={post} open={editOpen} onOpenChange={setEditOpen} />}
      {canReport && <ReportModal type="post" targetId={post._id} open={reportOpen} onOpenChange={setReportOpen} />}
       {/* Comment Modal opens when the post comments are clicked */}
      { variant === 'feed' && <CommentsModal post={post} open={commentsOpen} onOpenChange={setCommentsOpen} /> } 
    </article>
  )
}