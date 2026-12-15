import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { useIsUserOnline } from '@/app/SocketProvider'
import { useProfile } from '../hooks/useProfile'
import { useToggleFollow } from '../hooks/useFollow'
import { useUserPosts } from '../hooks/useUserPosts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { PostGrid } from '@/features/posts/components/PostGrid'
import { FollowListModal } from '../components/FollowListModal'
import { Link } from 'react-router-dom'
import { MessageButton } from '@/features/messages/components/MessageButton'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Flag } from 'lucide-react'
import { ReportModal } from '@/features/reports/components/ReportModal'

export function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const currentUser = useAppSelector((s) => s.auth.user)
  const [followListOpen, setFollowListOpen] = useState<'followers' | 'following' | null>(null)

  // in ProfilePage, next to the other useState:
  const [reportOpen, setReportOpen] = useState(false)



  const { data, isLoading, isError } = useProfile(username!)
  const postsQuery = useUserPosts(username!)
  const isOnline = useIsUserOnline(data?.user._id)

  const isOwnProfile = currentUser?.username === username
  const toggleFollow = useToggleFollow(username!, data?.isFollowing ?? false)
  

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 p-4">
        <div className="h-20 w-20 rounded-full bg-muted" />
        <div className="h-4 w-32 bg-muted" />
      </div>
    )
  }

  if (isError || !data) {
    return <p className="py-8 text-center text-sm text-muted-foreground">User not found.</p>
  }

  const { user, followersCount, followingCount, isFollowing } = data

  return (
    <div className='pl-4 pt-2 max-w-2xl'>
      <div className="flex items-start gap-6 p-4">
        <Avatar className="h-20 w-20">
          <AvatarImage src={user.profilePicture} alt={user.username} />
          <AvatarFallback className="text-xl">{user.username[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold">{user.username}</h1>

            {isOwnProfile ? (
              <Button variant="outline" size="sm" render={<Link to="/settings/profile" />} nativeButton={false}>
                <Settings className="mr-1.5 h-3.5 w-3.5" />
                Edit profile
              </Button>
            ) : ( <div className='flex flex-row gap-2'> 
                  <Button
                    size="sm"
                    variant={isFollowing ? 'outline' : 'default'}
                    onClick={() => toggleFollow.mutate()}
                    disabled={toggleFollow.isPending}
                    className="hover:cursor-pointer"
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  <MessageButton username={username!} />
                  {currentUser && (
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More options" className="hover:cursor-pointer" />}>
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setReportOpen(true)} className="text-destructive hover:cursor-pointer">
                        <Flag className="mr-2 h-4 w-4" />
                        Report account
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

              </div> 
            )}
          </div>

          {isOnline && (
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Active now
            </div>
          )}

          <div className="mt-3 flex gap-5 text-sm">
            <button onClick={() => setFollowListOpen('followers')} className="hover:underline hover:cursor-pointer">
              <strong>{followersCount}</strong> followers
            </button>
            <button onClick={() => setFollowListOpen('following')} className="hover:underline hover:cursor-pointer">
              <strong>{followingCount}</strong> following
            </button>
          </div>

          {user.bio && <p className="mt-2 text-sm text-muted-foreground">{user.bio}</p>}
        </div>
      </div>

      <div className="border-t">
        <PostGrid query={postsQuery} emptyMessage={isOwnProfile ? "You haven't posted yet." : `${user.username} hasn't posted yet.`} />
      </div>   

      {followListOpen && (
        <FollowListModal
          username={username!}
          type={followListOpen}
          open={!!followListOpen}
          onOpenChange={(open) => !open && setFollowListOpen(null)}
        /> 
      )}    
      
      {reportOpen && (
         <ReportModal type="account" targetId={user._id} open={reportOpen} onOpenChange={setReportOpen} /> 
      )}
    </div>
  )
}