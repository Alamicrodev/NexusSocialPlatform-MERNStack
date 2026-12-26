import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useState } from 'react'
import { useAppSelector } from '@/app/hooks'
import { useFeedDiscovery } from '@/features/posts/hooks/useFeedDiscovery'
import { useQuery } from '@tanstack/react-query'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useDebounce } from '@/hooks/useDebounce'
import { searchUsers } from '@/features/users/api/usersApi'

function ProfileSearch() {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const query = value.trim().replace(/^@/, '')
  const debounced = useDebounce(query, 300)
  const results = useQuery({
    queryKey: ['users', 'search', debounced],
    queryFn: () => searchUsers(debounced),
    enabled: debounced.length > 0,
  })
  const showResults = focused && query.length > 0

  return (
    <div className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
    }}>
      <div className="flex h-11 items-center gap-2 rounded-xl border bg-card px-3 text-sm text-muted-foreground transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 focus-within:ring-offset-2 focus-within:ring-offset-background">
        <Search className="h-4 w-4 shrink-0" />
        <input
          type="search"
          aria-label="Search profiles"
          placeholder="Search profiles..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(event) => { if (event.key === 'Escape') setFocused(false) }}
          className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {value && <button type="button" aria-label="Clear profile search" onClick={() => setValue('')}><X className="h-4 w-4" /></button>}
      </div>
      {showResults && (
        <div role="region" aria-label="Profile search results" className="absolute left-0 right-0 z-20 mt-1 overflow-hidden rounded-xl border bg-popover p-1 text-popover-foreground shadow-md">
          {query !== debounced || results.isPending ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">Searching...</p>
          ) : results.isError ? (
            <p role="alert" className="px-3 py-2 text-sm text-destructive">Couldn’t load profiles.</p>
          ) : !results.data?.length ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No profiles found.</p>
          ) : results.data.map((profile) => (
            <Link key={profile._id} to={'/u/' + profile.username} onClick={() => { setValue(''); setFocused(false) }} className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarImage src={profile.profilePicture} alt="" />
                <AvatarFallback>{profile.username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="truncate font-medium">{profile.username}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function NexusRightRail() {
  const currentUserId = useAppSelector((state) => state.auth.user?._id)
  const { suggestedProfiles, trendingTopics } = useFeedDiscovery(currentUserId)

  return (
    <aside aria-label="Discover people and topics" className="hidden min-w-0 space-y-5 pt-1 xl:block">
      <ProfileSearch />

      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-4 text-base font-semibold">Suggested profiles</h2>
        <div className="space-y-4">
          {suggestedProfiles.length === 0 ? (
            <p className="text-sm text-muted-foreground">Profiles from your loaded feeds will appear here.</p>
          ) : suggestedProfiles.map((profile) => (
            <div key={profile.id} className="flex items-center justify-between gap-3">
              <Link to={`/u/${profile.username}`} className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={profile.profilePicture} alt="" />
                  <AvatarFallback>{profile.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{profile.username}</p>
                  <p className="nexus-mono truncate text-[11px] text-muted-foreground">@{profile.username}</p>
                </div>
              </Link>
              <Link to={`/u/${profile.username}`} className="shrink-0 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-muted">
                View
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-3 text-base font-semibold">Trending topics</h2>
        {trendingTopics.length === 0 ? (
          <p className="text-sm text-muted-foreground">Hashtags from your loaded feeds will appear here.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {trendingTopics.map((topic) => (
              <Link key={topic} to={`/explore?tag=${encodeURIComponent(topic)}`} className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-accent">
                #{topic}
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="px-1 text-xs text-muted-foreground">2027 Nexus built by Alamicrodev.</p>
    </aside>
  )
}
