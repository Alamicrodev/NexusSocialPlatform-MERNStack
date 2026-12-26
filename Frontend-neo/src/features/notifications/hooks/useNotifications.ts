import { useInfiniteQuery } from '@tanstack/react-query'
import { getNotifications } from '../api/notificationsApi'

//Hook to get paginated notifications

export function useNotificationsList() {
  return useInfiniteQuery({
    queryKey: ['notifications', 'list'],
    queryFn: ({ pageParam }) => getNotifications({ page: pageParam, limit: 15 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
  })
}