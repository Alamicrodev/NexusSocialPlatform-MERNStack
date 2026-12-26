import type { UseInfiniteQueryResult, InfiniteData } from '@tanstack/react-query'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { PostCard } from './PostCard'
import { PostSkeleton } from './PostSkeleton'
import type { PostsFeedResponse } from '../types'

interface PostListProps {
  query: UseInfiniteQueryResult<InfiniteData<PostsFeedResponse>, Error>
  emptyMessage?: string
}

export function PostList({ query, emptyMessage = 'No posts yet.' }: PostListProps) {
  const { data, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = query

  const sentinelRef = useIntersectionObserver({
    onIntersect: () => fetchNextPage(),
    enabled: !!hasNextPage && !isFetchingNextPage,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (isError) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Couldn't load posts. Try refreshing.</p>
  }

  const posts = data?.pages.flatMap((page) => page.posts) ?? []

  if (posts.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>
  }

  return (
    <div className="space-y-4">

      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}

      <div ref={sentinelRef} className="h-4" />

      {isFetchingNextPage && <PostSkeleton />}
    </div>
  )
}