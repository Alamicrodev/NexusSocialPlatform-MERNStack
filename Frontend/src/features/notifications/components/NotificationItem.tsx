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

  const handleClick = () => {
    if (!notification.read) markRead.mutate(notification._id)

    const link = getNotificationLink(notification)
    if (link) navigate(link)
    // it's post-related, the click should open that post page.
  }

  return (
    <div
      onClick={handleClick}
      className={cn(
        'flex cursor-pointer items-start gap-3 border-b p-3 hover:bg-muted/50',
        !notification.read && 'bg-blue-50/50 dark:bg-blue-950/30'
      )}
    >
      <Link to={notification.sender ? `/u/${notification.sender.username}` : '#'} onClick={(e) => e.stopPropagation()}>
        <Avatar className="h-9 w-9">
          <AvatarImage src={notification.sender?.profilePicture} alt={notification.sender?.username} />
          <AvatarFallback>{notification.sender?.username[0]?.toUpperCase() ?? '!'}</AvatarFallback>
        </Avatar>
      </Link>

      <div className="flex-1">
        <p className="text-sm">{getNotificationText(notification)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>

      {!notification.read && <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />}

      <button
        onClick={(e) => {
          e.stopPropagation()
          deleteNotif.mutate(notification)
        }}
        className="flex-shrink-0 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground hover:cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}