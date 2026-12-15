import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import { markNotificationRead, markAllNotificationsRead, deleteNotification } from '../api/notificationsApi'
import type { AppNotification, NotificationsResponse } from '../types'

// Tanstack Hooks to Mark notifications as Read, or delete them.  

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(notificationId),
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] })

      const previous = queryClient.getQueriesData<InfiniteData<NotificationsResponse>>({
        queryKey: ['notifications', 'list'],
      })

      queryClient.setQueriesData<InfiniteData<NotificationsResponse>>(
        { queryKey: ['notifications', 'list'] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map((n) =>
                n._id === notificationId ? { ...n, read: true } : n
              ),
            })),
          }
        }
      )

      queryClient.setQueryData<number>(['notifications', 'unread-count'], (old) =>
        old ? Math.max(0, old - 1) : 0
      )

      return { previous }
    },
    onError: (_err, _vars, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.setQueriesData<InfiniteData<NotificationsResponse>>(
        { queryKey: ['notifications', 'list'] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map((n) => ({ ...n, read: true })),
            })),
          }
        }
      )
      queryClient.setQueryData(['notifications', 'unread-count'], 0)
    },
  })
}

export function useDeleteNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notification: AppNotification) => deleteNotification(notification._id),
    onSuccess: (_result, notification) => {
      queryClient.setQueriesData<InfiniteData<NotificationsResponse>>(
        { queryKey: ['notifications', 'list'] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              notifications: page.notifications.filter((n) => n._id !== notification._id),
            })),
          }
        }
      )
      if (!notification.read) {
        queryClient.setQueryData<number>(['notifications', 'unread-count'], (old) =>
          old ? Math.max(0, old - 1) : 0
        )
      }
    },
  })
}