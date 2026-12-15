import { useNotificationsList } from '../hooks/useNotifications'
import { useMarkAllNotificationsRead } from '../hooks/useNotificationActions'
import { NotificationItem } from '../components/NotificationItem'
import { Button } from '@/components/ui/button'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'

//notification page

export function NotificationsPage() {
  const query = useNotificationsList()
  const markAllRead = useMarkAllNotificationsRead()

  const notifications = query.data?.pages.flatMap((p) => p.notifications) ?? []
  const hasUnread = notifications.some((n) => !n.read);

  const sentinelRef = useIntersectionObserver({
    onIntersect: () => query.fetchNextPage(),
    enabled: !!query.hasNextPage && !query.isFetchingNextPage,
  })

  return (
    <div className='pl-2 pt-4 max-w-2xl'>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Notifications</h1>
        {hasUnread && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
            Mark all as read
          </Button>
        )}
      </div>

      {query.isLoading && <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>}

      {!query.isLoading && notifications.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">No notifications yet.</p>
      )}

      <div className="rounded-md border bg-card text-card-foreground">
        {notifications.map((n) => (
          <NotificationItem key={n._id} notification={n} />
        ))}
      </div>

      <div ref={sentinelRef} className="h-4" />
    </div>
  )
}