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
import { useBlogs } from '@/features/blogs/hooks/useBlogs'
import { BlogCard } from '@/features/blogs/components/BlogCard'
import { Skeleton } from '@/components/ui/skeleton'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'

export function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const currentUser = useAppSelector((s) => s.auth.user)
  const [followListOpen, setFollowListOpen] = useState<'followers' | 'following' | null>(null)
  const [profileTab, setProfileTab] = useState<'posts' | 'articles'>('posts')

  // in ProfilePage, next to the other useState:
  const [reportOpen, setReportOpen] = useState(false)



  const { data, isLoading, isError } = useProfile(username!)
  const postsQuery = useUserPosts(username!)
  const articlesQuery = useBlogs({ author: username })
  const articlesSentinel = useIntersectionObserver({
    onIntersect: () => articlesQuery.fetchNextPage(),
    enabled: profileTab === 'articles' && !!articlesQuery.hasNextPage && !articlesQuery.isFetchingNextPage,
  })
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
    <div className="mx-auto w-full max-w-4xl space-y-5 py-6">
      <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Avatar className="h-20 w-20 shrink-0 sm:h-24 sm:w-24">
          <AvatarImage src={user.profilePicture} alt={user.username} />
          <AvatarFallback className="text-xl">{user.username[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight">{user.username}</h1>
              <p className="nexus-mono mt-0.5 text-xs text-muted-foreground">{user.username}</p>
            </div>

            {isOwnProfile ? (
              <Button variant="outline" size="sm" render={<Link to="/settings/profile" />} nativeButton={false}>
                <Settings className="mr-1.5 h-3.5 w-3.5" />
                Edit profile
              </Button>
              ) : ( <div className='ml-auto flex flex-row gap-2'> 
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

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <button onClick={() => setFollowListOpen('followers')} className="hover:underline hover:cursor-pointer">
              <strong>{followersCount}</strong> followers
            </button>
            <button onClick={() => setFollowListOpen('following')} className="hover:underline hover:cursor-pointer">
              <strong>{followingCount}</strong> following
            </button>
          </div>

        </div>
      </div>
      {user.bio && <p className="mt-4 max-w-3xl text-sm leading-relaxed">{user.bio}</p>}
      </div>

      <div role="tablist" aria-label="Profile content" className="flex gap-6 border-b text-sm font-semibold">
        {(['posts', 'articles'] as const).map((tab) => <button key={tab} type="button" role="tab" aria-selected={profileTab === tab} onClick={() => setProfileTab(tab)} className={`border-b-2 px-1 pb-2.5 capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${profileTab === tab ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{tab}</button>)}
      </div>
      {profileTab === 'posts' ? <PostGrid query={postsQuery} emptyMessage={isOwnProfile ? "You haven't posted yet." : `${user.username} hasn't posted yet.`} /> : (
        articlesQuery.isLoading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:3}).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}</div> : articlesQuery.isError ? <p className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">Couldn’t load articles. Try again.</p> : (articlesQuery.data?.pages.flatMap((page) => page.blogs) ?? []).length ? <><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{articlesQuery.data?.pages.flatMap((page) => page.blogs).map((blog) => <BlogCard key={blog._id} blog={blog} />)}</div><div ref={articlesSentinel} className="flex h-8 justify-center">{articlesQuery.isFetchingNextPage && <Skeleton className="h-4 w-24" />}</div></> : <p className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">{isOwnProfile ? "You haven’t published an article yet." : `${user.username} hasn’t published an article yet.`}</p>
      )}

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
