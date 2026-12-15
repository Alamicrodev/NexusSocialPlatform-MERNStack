import { Link } from 'react-router-dom'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useFollowList } from '../hooks/useFollowList'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useCallback } from 'react'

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
      <DialogContent className="max-h-[70vh] max-w-sm overflow-hidden rounded-md p-0">
        <DialogHeader className="border-b p-3">
          <DialogTitle className="text-sm capitalize">{type}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {query.isLoading && <p className="py-4 text-center text-sm text-muted-foreground">Loading...</p>}
          {!query.isLoading && users.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No {type} yet.</p>
          )}

          {users.length > 0 && users.map((user) => (
            <Link
              key={user._id}
              to={`/u/${user.username}`}
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-2 rounded-md p-2 hover:bg-muted"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.profilePicture} alt={user.username} />
                <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{user.username}</span>
            </Link>
          ))}

          <div ref={sentinelRef} className="h-4" />
        </div>
      </DialogContent>
    </Dialog>
  )
}