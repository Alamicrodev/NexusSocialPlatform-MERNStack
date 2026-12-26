import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useMarkNotificationRead, useDeleteNotification } from '../hooks/useNotificationActions'
import { getNotificationText, getNotificationLink } from '../lib/notificationText'
import { cn } from '@/lib/utils'
import type { AppNotification } from '../types'

export function NotificationItem({ notification }: { notification: AppNotification }) {
  const navigate = useNavigate()
  const markRead = useMarkNotificationRead()
  const deleteNotif = useDeleteNotification()
  const notificationText = getNotificationText(notification)

  const handleClick = () => {
    if (!notification.read) markRead.mutate(notification._id)
    const link = getNotificationLink(notification)
    if (link) navigate(link)
  }

  return (
    <article className={cn('group flex items-start gap-3 border-b border-border/70 p-4 transition-colors duration-150 hover:bg-muted/45', !notification.read && 'bg-teal-50/55 dark:bg-teal-950/20')}>
      <Link aria-label={notification.sender ? `View @${notification.sender.username}'s profile` : 'Notification sender'} to={notification.sender ? `/u/${notification.sender.username}` : '#'} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar className="h-10 w-10 ring-1 ring-border/60">
          <AvatarImage src={notification.sender?.profilePicture} alt={notification.sender?.username} />
          <AvatarFallback>{notification.sender?.username[0]?.toUpperCase() ?? '!'}</AvatarFallback>
        </Avatar>
      </Link>
      <button type="button" onClick={handleClick} className="min-w-0 flex-1 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <p className="text-sm leading-6">{notificationText}</p>
        <time dateTime={notification.createdAt} className="mt-1 block text-xs text-muted-foreground">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</time>
      </button>
      {!notification.read && <span aria-label="Unread" className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-teal-700 dark:bg-teal-300" />}
      <button type="button" aria-label={`Delete notification: ${notificationText}`} onClick={() => deleteNotif.mutate(notification)} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <X className="h-3.5 w-3.5" />
      </button>
    </article>
  )
}
