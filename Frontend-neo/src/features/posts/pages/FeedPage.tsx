import { useSearchParams } from 'react-router-dom'
import { useGlobalFeed, usePersonalFeed } from '../hooks/usePostsFeed'
import { CreatePostBar } from '../components/CreatePostBar'
import { PostList } from '../components/PostList'
import { NexusRightRail } from '@/components/layout/NexusRightRail'

export function FeedPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const latest = searchParams.get('feed') === 'latest'
  const followingFeed = usePersonalFeed(!latest)
  // Latest and Explore share this global-feed query and /posts/feed/global endpoint.
  const allPostsFeed = useGlobalFeed(latest)
  const feedQuery = latest ? allPostsFeed : followingFeed


  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 px-4 py-6 md:px-6 xl:grid-cols-[minmax(0,632px)_252px] xl:justify-center xl:gap-12">
      <section className="min-w-0">
        <CreatePostBar />
        <div role="tablist" aria-label="Feed posts" className="mb-5 flex gap-6 border-b">
          <button
            type="button"
            role="tab"
            aria-selected={!latest}
            onClick={() => setSearchParams({})}
            className={`border-b-2 px-1 pb-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${!latest ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >Following</button>
          <button
            type="button"
            role="tab"
            aria-selected={latest}
            onClick={() => setSearchParams({ feed: 'latest' })}
            className={`border-b-2 px-1 pb-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${latest ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >Latest</button>
        </div>
        <PostList
          query={feedQuery}
          emptyMessage={latest ? 'No posts to explore yet.' : 'No posts yet — follow some people to see their posts here.'}
        />
      </section>
      <NexusRightRail />
    </div>
  )
}
