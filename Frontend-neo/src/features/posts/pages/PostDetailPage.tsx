import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getPostById } from '../api/postsApi'
import { PostCard } from '../components/PostCard'
import { PostSkeleton } from '../components/PostSkeleton'
import { CommentsThread } from '@/features/comments/components/CommentsThread'

//Page shows the post with comments.

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['posts', 'detail', postId],
    queryFn: () => getPostById(postId!),
    enabled: !!postId,
  })

  if (isLoading) return <PostSkeleton />
  if (isError || !post) return <p className="py-8 text-center text-sm text-muted-foreground">Post not found.</p>

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 md:px-6">
      <Link to="/feed" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to feed</Link>
      <div className="min-h-[calc(100vh-5rem)] space-y-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:flex md:h-[calc(100vh-5rem)] md:space-y-0 md:gap-4 md:pb-0">
        <div className="overflow-y-auto md:w-[55%]">
          <PostCard post={post} variant="inModal" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-border/75 bg-card shadow-sm md:flex md:w-[45%] md:flex-col">
          <CommentsThread postId={post._id} />
        </div>
      </div>
    </div>
  )
}
