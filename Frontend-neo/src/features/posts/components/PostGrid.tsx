import { Link } from 'react-router-dom'
import { Image as ImageIcon, Play, Music, FileText, MessageCircle, Heart, ArrowUpRight } from 'lucide-react'
import type { UseInfiniteQueryResult, InfiniteData } from '@tanstack/react-query'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import type { PostsFeedResponse } from '../types'

//PostGrid (Instagram style) used in userProfile page.

function PostThumbnail({ post }: { post: PostsFeedResponse['posts'][number] }) {
  const firstMedia = post.media[0]

  return (
    <div className="group relative aspect-[4/3] overflow-hidden bg-muted">
    <Link to={`/post/${post._id}`} className="block h-full w-full" aria-label="Open post">
      {firstMedia?.type === 'image' && <img src={firstMedia.url} alt="" className="h-full w-full object-cover" />}
      {firstMedia?.type === 'video' && (
        <>
          <video src={firstMedia.url} className="h-full w-full object-cover" />
          <Play className="absolute right-1.5 top-1.5 h-4 w-4 text-white drop-shadow" />
        </>
      )}
      {firstMedia?.type === 'audio' && (
        <div className="flex h-full w-full flex-col items-center justify-center text-center gap-2 p-4 text-xs text-muted-foreground">
          <Music className="h-8 w-8 text-muted-foreground" />
          <p className="line-clamp-2"> {post.text} </p>
          
        </div>
      )}
      {firstMedia?.type === 'document' && (
        <div className="flex h-full w-full flex-col items-center justify-center text-center gap-2 p-4 text-xs text-muted-foreground">
          <FileText className="h-8 w-8 text-muted-foreground"  />
          <p className="line-clamp-2"> {post.text} </p>
        </div>
      )}
      {!firstMedia && (
        <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
          {post.text || <ImageIcon className="h-6 w-6 text-muted-foreground" />}
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
        <span className="flex items-center gap-1 text-sm font-medium">
          <Heart className="h-4 w-4 fill-white" /> {post.likesCount}
        </span>
        <span className="flex items-center gap-1 text-sm font-medium">
          <MessageCircle className="h-4 w-4 fill-white" /> {post.commentsCount}
        </span>
      </div>
    </Link>
    {firstMedia?.type === 'image' && <Link to={`/post/${post._id}`} aria-label="Open post" title="Open post" className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"><ArrowUpRight size={16} /></Link>}
    </div>
  )
}

export function PostGrid({
  query,
  emptyMessage = 'No posts yet.',
}: {
  query: UseInfiniteQueryResult<InfiniteData<PostsFeedResponse>, Error>
  emptyMessage?: string
}) {
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = query
  const posts = data?.pages.flatMap((p) => p.posts) ?? []

  const sentinelRef = useIntersectionObserver({
    onIntersect: () => fetchNextPage(),
    enabled: !!hasNextPage && !isFetchingNextPage,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {posts.map((post) => (
          <article key={post._id} className="overflow-hidden rounded-2xl border bg-card">
            <PostThumbnail post={post} />
            <Link to={`/post/${post._id}`} className="block p-4 hover:bg-muted/30">
              <p className="line-clamp-3 min-h-14 text-sm leading-relaxed">{post.text || 'A new post on Nexus.'}</p>
              <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span className="nexus-mono truncate">{post.author.username}</span>
                <span className="shrink-0 font-semibold">{post.likesCount} likes</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
      <div ref={sentinelRef} className="h-4" />
    </>
  )
}
