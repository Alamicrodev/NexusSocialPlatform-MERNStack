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
    <article className={cn("w-full min-w-0 overflow-hidden rounded-2xl border border-border/75 bg-card text-card-foreground shadow-sm", variant === "feed" && "transition-shadow duration-200 hover:shadow-md")}>
      <header className="flex items-center justify-between px-4 pt-4 sm:px-5 sm:pt-5">
        <Link to={`/u/${post.author.username}`} className="group/author flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div className="relative shrink-0">
            <Avatar className="h-10 w-10 ring-1 ring-border/70">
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
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight group-hover/author:underline">{post.author.username}</p>
            <p className="nexus-mono text-[10px] text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}   {/* calculates how long ago the post was created */}
            </p>
          </div>
        </Link>

        {(canEdit || canDelete || canReport) && (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Post options" className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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
      {post.text && <RichText text={post.text} className="whitespace-pre-wrap px-4 py-4 text-[15px] leading-7 sm:px-5" />}


      <PostMediaCarousel media={visualMedia} compact={variant === 'inModal'} />

      {audioMedia.map((audio) => (
        <AudioPlayer key={audio.publicId} src={audio.url} />   //audio player for each audio file.
       ))}
      <PostDocumentList documents={documents} />

      {post.location && <PostLocationCard location={post.location} />}

      <footer className="mx-4 flex items-center gap-2 border-t border-border/70 py-3 sm:mx-5">
        <button
          onClick={() => toggleLike.mutate()}
          aria-label={`${post.isLiked ? "Unlike" : "Like"} post${post.likesCount ? `, ${post.likesCount} likes` : ""}`} className="flex min-h-10 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          disabled={false}
        >
          <Heart className={cn('h-5 w-5', post.isLiked && 'fill-[#005c55] text-[#005c55] dark:fill-[#5eead4] dark:text-[#5eead4]')} />
          {post.likesCount > 0 && post.likesCount}
        </button>

          {/* Comment button only works if in feed */}
          {variant === 'feed' ? (
            <button onClick={() => setCommentsOpen(true)} aria-label={`View comments${post.commentsCount ? `, ${post.commentsCount} comments` : ""}`} className="flex min-h-10 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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
