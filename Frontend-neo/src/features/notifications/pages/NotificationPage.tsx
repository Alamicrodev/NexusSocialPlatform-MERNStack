import { useState } from 'react'
import { useNotificationsList } from '../hooks/useNotifications'
import { useMarkAllNotificationsRead } from '../hooks/useNotificationActions'
import { NotificationItem } from '../components/NotificationItem'
import { Button } from '@/components/ui/button'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { NexusRightRail } from '@/components/layout/NexusRightRail'

//notification page

export function NotificationsPage() {
  const [view, setView] = useState<'all' | 'unread'>('all')
  const query = useNotificationsList()
  const markAllRead = useMarkAllNotificationsRead()

  const notifications = query.data?.pages.flatMap((p) => p.notifications) ?? []
  const visibleNotifications = view === 'unread' ? notifications.filter((n) => !n.read) : notifications
  const hasUnread = notifications.some((n) => !n.read);

  const sentinelRef = useIntersectionObserver({
    onIntersect: () => query.fetchNextPage(),
    enabled: !!query.hasNextPage && !query.isFetchingNextPage,
  })

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 px-4 py-6 md:px-6 xl:grid-cols-[minmax(0,632px)_252px] xl:justify-center xl:gap-12">
      <section className="min-w-0">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <div><p className="nexus-mono text-xs font-semibold uppercase tracking-[.16em] nexus-accent">Your activity</p><h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Notifications</h1></div>
        {hasUnread && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
            Mark all as read
          </Button>
        )}
      </div>

      <div role="tablist" aria-label="Notification filter" className="mb-4 flex gap-1 border-b">
        {(['all', 'unread'] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={view === item} onClick={() => setView(item)} className={`rounded-t-lg px-4 py-2.5 text-sm font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === item ? 'border-b-2 border-foreground text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>{item}{item === 'unread' && hasUnread ? <span className="ml-2 rounded-full bg-[#005c55] px-1.5 py-0.5 text-[10px] text-white dark:bg-[#5eead4] dark:text-[#003733]">{notifications.filter((n) => !n.read).length}</span> : null}</button>)}
      </div>

      {query.isLoading && <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>}

      {!query.isLoading && visibleNotifications.length === 0 && (
        <p className="rounded-2xl border bg-card py-12 text-center text-sm text-muted-foreground">{view === 'unread' ? 'You’re all caught up.' : 'No notifications yet.'}</p>
      )}

      <div className="overflow-hidden rounded-2xl border bg-card text-card-foreground">
        {visibleNotifications.map((n) => (
          <NotificationItem key={n._id} notification={n} />
        ))}
      </div>

      <div ref={sentinelRef} className="h-4" />
      </section>
      <NexusRightRail />
    </div>
  )
}
