export type NotificationCategory = 'attendance' | 'academic' | 'administrative' | 'tasks'

export interface NotificationItem {
  id: string
  data: {
    category: NotificationCategory
    event_type: string
    title_key: string
    body_key: string
    params: Record<string, string | number>
    action_url: string | null
  }
  read_at: string | null
  created_at: string
}

export interface NotificationsResponse {
  data: NotificationItem[]
  meta: {
    current_page: number
    last_page: number
    total: number
    unread_count: number
  }
}

export interface NotificationPreferences {
  attendance: boolean
  academic: boolean
  administrative: boolean
  tasks: boolean
  in_app_enabled: boolean
  email_enabled: boolean
}
