import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { useSearchUsers } from '@/features/users/hooks/useSearchUsers'
import { useGlobalFeed, useTagFeed } from '../hooks/usePostsFeed'
// import { PostList } from '../components/PostList'
import { PostGrid } from '../components/PostGrid'
import { useSearchParams } from 'react-router-dom'

export function ExplorePage() {
  const [urlSearchParams] = useSearchParams()
  const [userSearch, setUserSearch] = useState('')
  // Accept usernames with or without the @ prefix.
  const usernameQuery = userSearch.trim().replace(/^@/, '')
  const { data: userSuggestions } = useSearchUsers(usernameQuery)
  
  const tag = urlSearchParams.get("tag")

  const feedQuery = tag ? useTagFeed(tag ?? ""): useGlobalFeed() 

 

  
  return <div className='pt-4 pl-2 max-w-2xl flex flex-col gap-4'>
    { tag? <h1 className='font-semibold text-xl'>#{tag} </h1> : <h1 className='font-semibold text-xl'> Explore </h1> }
    {!tag && (
      <div className="relative w-full">
        <Input
          value={userSearch}
          onChange={(event) => setUserSearch(event.target.value)}
          placeholder="Search users by username"
          aria-label="Search users by username"
          className="text-foreground"
        />
        {usernameQuery.length > 0 && userSuggestions && userSuggestions.length > 0 && (
          <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md">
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
    <PostGrid query={feedQuery}    {...(tag && { tag })}  emptyMessage="No posts to explore yet." />
  </div>
}
