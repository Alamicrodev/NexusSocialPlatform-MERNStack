export interface NotificationSender {
  _id: string
  username: string
  profilePicture: string
}

export interface NotificationPost {
  _id: string
  text: string
}

export interface AppNotification {
  _id: string
  recipient: string
  sender?: NotificationSender
  type: string // open-ended per backend — see note above
  post?: NotificationPost
  comment?: string
  report?: string
  reason?: string
  read: boolean
  createdAt: string
}

export interface NotificationsResponse {
  notifications: AppNotification[]
  total: number
  unreadCount: number
  page: number
  limit: number
}