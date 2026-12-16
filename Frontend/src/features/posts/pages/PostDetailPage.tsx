import { useParams } from 'react-router-dom'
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
    <div className="pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] bg-card text-card-foreground min-h-[calc(100vh-4rem)] md:pb-0 md:flex md:h-[calc(100vh-4rem)]">
      <div className="overflow-y-auto md:w-[55%] md:border-r">
        <PostCard post={post} variant="inModal" />
      </div>
      <div className="overflow-y-auto md:w-[45%]">
        <CommentsThread postId={post._id} />
      </div>
    </div>
  )
}