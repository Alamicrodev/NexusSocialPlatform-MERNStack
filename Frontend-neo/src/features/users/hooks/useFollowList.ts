import { useInfiniteQuery } from '@tanstack/react-query'
import { getFollowers, getFollowing } from '../api/usersApi'


//Tanstack hook to get the paginated followers/following of a profile. 


export function useFollowList(username: string, type: 'followers' | 'following', enabled: boolean) {
  const fetcher = type === 'followers' ? getFollowers : getFollowing

  return useInfiniteQuery({
    queryKey: ['users', type, username],
    queryFn: ({ pageParam }) => fetcher(username, { page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
    enabled,
  })
}