import { useInfiniteQuery } from '@tanstack/react-query'
import { getUserPosts } from '../api/usersApi'

//tanstack hook to get the paginated users posts

export function useUserPosts(username: string) {
  return useInfiniteQuery({
    queryKey: ['posts', 'user', username],
    queryFn: ({ pageParam }) => getUserPosts(username, { page: pageParam, limit: 12 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
    enabled: !!username,
  })
}