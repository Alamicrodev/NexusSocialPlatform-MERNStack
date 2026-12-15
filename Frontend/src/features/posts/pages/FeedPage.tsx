import { usePersonalFeed } from '../hooks/usePostsFeed'
import { CreatePostBar } from '../components/CreatePostBar'
import { PostList } from '../components/PostList'

export function FeedPage() {
  const feedQuery = usePersonalFeed()


  return (
    <div className='pt-4 pl-2 max-w-2xl'>
      <CreatePostBar />
      <PostList
        query={feedQuery}
        emptyMessage="No posts yet — follow some people to see their posts here."
      />
    </div>
  )
}