import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { NotificationCategory, NotificationPreferences, NotificationsResponse } from '../types'

export const notificationKeys = {
  all: ['notifications'] as const,
  unread: () => [...notificationKeys.all, 'unread-count'] as const,
  list: (category?: NotificationCategory | 'all', unreadOnly?: boolean) =>
    [...notificationKeys.all, 'list', category ?? 'all', !!unreadOnly] as const,
  preferences: () => [...notificationKeys.all, 'preferences'] as const,
}

export function useUnreadNotificationsCount() {
  return useQuery({
    queryKey: notificationKeys.unread(),
    staleTime: 20_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: { unread_count: number } }>('/v1/notifications/unread-count')
      return data.data.unread_count
    },
  })
}

export function useNotifications(category?: NotificationCategory | 'all', unreadOnly = false, enabled = true) {
  return useQuery({
    queryKey: notificationKeys.list(category, unreadOnly),
    enabled,
    queryFn: async () => {
      const params: Record<string, unknown> = { per_page: 20 }
      if (category && category !== 'all') params.category = category
      if (unreadOnly) params.unread_only = 1
      const { data } = await apiClient.get<NotificationsResponse>('/v1/notifications', { params })
      return data
    },
  })
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/v1/notifications/${id}/read`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/v1/notifications/read-all')
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useNotificationPreferences(enabled = true) {
  return useQuery({
    queryKey: notificationKeys.preferences(),
    enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: NotificationPreferences }>('/v1/notifications/preferences')
      return data.data
    },
  })
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: Partial<NotificationPreferences>) => {
      const { data } = await apiClient.put<{ data: NotificationPreferences }>('/v1/notifications/preferences', payload)
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.preferences() }),
  })
}
