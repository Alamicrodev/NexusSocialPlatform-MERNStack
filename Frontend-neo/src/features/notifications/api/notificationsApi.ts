import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { NotificationsResponse } from '../types'


//api request for notifications 

export async function getNotifications({ page = 1, limit = 15 }: { page?: number; limit?: number }) {
  const { data } = await api.get<ApiResponse<NotificationsResponse>>('/notifications', {
    params: { page, limit },
  })
  return data.data
}

export async function markNotificationRead(notificationId: string) {
  await api.patch(`/notifications/${notificationId}/read`)
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all')
}

export async function deleteNotification(notificationId: string) {
  await api.delete(`/notifications/${notificationId}`)
}

export async function getUnreadNotificationCount() {
  const { data } = await api.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count')
  return data.data.unreadCount
}


