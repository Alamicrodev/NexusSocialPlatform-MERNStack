import { useQuery } from '@tanstack/react-query'
import { useAppSelector } from '@/app/hooks'
import { getUnreadNotificationCount } from '@/features/notifications/api/notificationsApi'
import { getUnreadMessageCount } from '@/features/messages/api/messagesApi'

//simple function gives the unread counts for both notifications and messages
//its shared so its out of individual notifications and messages features. 
//will be used in side nav bar to show notif icon in red with numbers.

export function useUnreadCounts() {
  const isAuthenticated = useAppSelector((s) => !!s.auth.accessToken)

  //React Query's core hook for fetching, caching, and syncing async data. 
  //You pass it a config object, {queryKey, queryFn, enabled, refetchInterval}
  //And it returns an object with the fetched data plus status flags (data, isLoading, isError, etc.).   
  
  const notifications = useQuery({
    queryKey: ['notifications', 'unread-count'],  //is conceptually similar to a file path: notifications/unread-count. The first element is the broad category, the second narrows down to the specific thing within that category.
    queryFn: getUnreadNotificationCount,
    enabled: isAuthenticated,
    // refetchInterval: 30000_000, 
    // no refetchInterval! SocketProvider keeps this cache entry updated in real time now
  })

  const messages = useQuery({
    queryKey: ['messages', 'unread-count'],
    queryFn: getUnreadMessageCount,
    enabled: isAuthenticated,
    refetchInterval: 30000_000,  // temporary — will replaced by socket push
  })

  return {
    notificationCount: notifications.data ?? 0,
    messageCount: messages.data ?? 0,
  }
}