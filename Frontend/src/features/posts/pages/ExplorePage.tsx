import { useGlobalFeed, useTagFeed } from '../hooks/usePostsFeed'
// import { PostList } from '../components/PostList'
import { PostGrid } from '../components/PostGrid'
import { useSearchParams } from 'react-router-dom'

export function ExplorePage() {
  const [urlSearchParams] = useSearchParams()
  
  const tag = urlSearchParams.get("tag")

  const feedQuery = tag ? useTagFeed(tag ?? ""): useGlobalFeed() 

 

  
  return <div className='pt-4 pl-2 max-w-2xl flex flex-col gap-4'>
    { tag? <h1 className='font-semibold text-xl'>#{tag} </h1> : <h1 className='font-semibold text-xl'> Explore </h1> }
    <PostGrid query={feedQuery}    {...(tag && { tag })}  emptyMessage="No posts to explore yet." />
  </div>
}