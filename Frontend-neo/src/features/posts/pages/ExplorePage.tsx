import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Search, TrendingUp } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { useSearchUsers } from '@/features/users/hooks/useSearchUsers'
import { useGlobalFeed, useTagFeed } from '../hooks/usePostsFeed'
import { useFeedDiscovery } from '../hooks/useFeedDiscovery'
// import { PostList } from '../components/PostList'
import { PostGrid } from '../components/PostGrid'
import { useSearchParams } from 'react-router-dom'
import { NexusRightRail } from '@/components/layout/NexusRightRail'

export function ExplorePage() {
  const [urlSearchParams] = useSearchParams()
  const [userSearch, setUserSearch] = useState('')
  // Accept usernames with or without the @ prefix.
  const usernameQuery = userSearch.trim().replace(/^@/, '')
  const { data: userSuggestions } = useSearchUsers(usernameQuery)
  const { trendingTopics } = useFeedDiscovery()
  
  const tag = urlSearchParams.get("tag")

  const feedQuery = tag ? useTagFeed(tag ?? ""): useGlobalFeed() 

 

  
  return <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 px-4 py-6 md:px-6 xl:grid-cols-[minmax(0,632px)_252px] xl:justify-center xl:gap-12">
    <section className="min-w-0 space-y-4 sm:space-y-5">
    <div className="rounded-2xl border bg-card p-4 sm:p-6">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] nexus-accent"><Compass className="h-4 w-4" /> Discover</div>
      <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight sm:mt-2 sm:text-3xl">{tag ? `#${tag}` : 'Explore Nexus'}</h1>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-2">Find people to follow, catch up on conversations, and see what the community is sharing.</p>
    {!tag && (
      <div className="relative mt-4 w-full max-w-2xl xl:hidden">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={userSearch}
          onChange={(event) => setUserSearch(event.target.value)}
          placeholder="Search users by username"
          aria-label="Search users by username"
          className="h-11 rounded-xl pl-10 text-sm text-foreground placeholder:text-sm focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
        {usernameQuery.length > 0 && userSuggestions && userSuggestions.length > 0 && (
          <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border bg-popover text-popover-foreground shadow-md">
            {userSuggestions.map((user) => (
              <Link
                key={user._id}
                to={`/u/${user.username}`}
                onClick={() => setUserSearch('')}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.profilePicture} alt={user.username} />
                  <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                {user.username}
              </Link>
            ))}
          </div>
        )}
      </div>
    )}
    {!tag && trendingTopics.length > 0 && <div className="mt-4 flex flex-wrap gap-2 xl:hidden" aria-label="Trending topics">
      <span className="inline-flex items-center gap-1 self-center pr-1 text-xs font-semibold text-muted-foreground"><TrendingUp className="h-3.5 w-3.5" /> Trending</span>
      {trendingTopics.map((topic) => (
        <Link key={topic} to={`/explore?tag=${encodeURIComponent(topic)}`} className="rounded-full border bg-card px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted">#{topic}</Link>
      ))}
    </div>}
    </div>
    <div className="flex items-center justify-between border-b pb-3">
      <h2 className="font-heading text-lg font-semibold">{tag ? 'Posts with this tag' : 'Popular in the community'}</h2>
      {tag && <Link to="/explore" className="text-xs font-medium nexus-accent hover:underline">Clear topic</Link>}
    </div>
    <PostGrid query={feedQuery} {...(tag && { tag })} emptyMessage="No posts to explore yet." />
    </section>
    <NexusRightRail />
  </div>
}
