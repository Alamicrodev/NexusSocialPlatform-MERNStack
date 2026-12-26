import { Link } from 'react-router-dom'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useFollowList } from '../hooks/useFollowList'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useCallback } from 'react'
import { ArrowUpRight, Users } from 'lucide-react'

interface FollowListModalProps {
  username: string
  type: 'followers' | 'following'
  open: boolean
  onOpenChange: (open: boolean) => void
}

//modal to show the followers/following list of users.

export function FollowListModal({ username, type, open, onOpenChange }: FollowListModalProps) {
  const query = useFollowList(username, type, open)
  const users = query.data?.pages.flatMap((p) => p.users) ?? []


  const onIntersect = useCallback(() => {  //put in callback bcz: 
    query.fetchNextPage()       //if little to no follower/following list > intersectionelement already visible > runs onIntersect > tries to get nextPage > 
  }, [query.fetchNextPage])


  const sentinelRef = useIntersectionObserver({
    onIntersect: onIntersect,
    enabled: !!query.hasNextPage && !query.isFetchingNextPage,
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(72vh,640px)] max-w-md overflow-hidden rounded-2xl border bg-card p-0 shadow-xl">
        <DialogHeader className="border-b px-5 py-3 text-left">
          <DialogTitle className="flex items-center gap-2 font-heading text-xl font-bold capitalize">
            <Users className="h-5 w-5 text-muted-foreground" />
            {type}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[min(60vh,520px)] overflow-y-auto p-2.5 sm:p-3">
          {query.isLoading && <p className="py-10 text-center text-sm text-muted-foreground">Loading {type}...</p>}
          {query.isError && <p role="alert" className="py-10 text-center text-sm text-destructive">Couldn’t load this list. Try again.</p>}
          {!query.isLoading && !query.isError && users.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">No {type} yet.</p>
          )}

          {!query.isError && users.length > 0 && users.map((user) => (
            <Link
              key={user._id}
              to={`/u/${user.username}`}
              onClick={() => onOpenChange(false)}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar className="h-10 w-10 shrink-0 ring-1 ring-border/70">
                <AvatarImage src={user.profilePicture} alt={user.username} />
                <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{user.username}</span>
                <span className="block text-xs text-muted-foreground">View profile</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            </Link>
          ))}

          <div ref={sentinelRef} className="h-2" />
          {query.isFetchingNextPage && <p className="py-3 text-center text-xs text-muted-foreground">Loading more...</p>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
