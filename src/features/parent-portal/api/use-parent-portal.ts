import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type {
  ParentAnnouncement,
  ParentChild,
  ParentChildAcademics,
  ParentChildAttendance,
  ParentChildBehavior,
  ParentChildOverview,
  ParentMessagesResponse,
  ParentNotification,
} from '../types'

export const parentKeys = {
  all: ['parent-portal'] as const,
  children: () => [...parentKeys.all, 'children'] as const,
  overview: (childId: string) => [...parentKeys.all, 'overview', childId] as const,
  academics: (childId: string) => [...parentKeys.all, 'academics', childId] as const,
  attendance: (childId: string) => [...parentKeys.all, 'attendance', childId] as const,
  behavior: (childId: string) => [...parentKeys.all, 'behavior', childId] as const,
  notifications: () => [...parentKeys.all, 'notifications'] as const,
  announcements: () => [...parentKeys.all, 'announcements'] as const,
  messages: () => [...parentKeys.all, 'messages'] as const,
}

export function useParentChildren() {
  return useQuery({
    queryKey: parentKeys.children(),
    staleTime: 1000 * 60,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentChild[] }>('/v1/parent/children')
      return data.data
    },
  })
}

export function useParentChildOverview(childId?: string) {
  return useQuery({
    queryKey: parentKeys.overview(childId ?? ''),
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentChildOverview }>(`/v1/parent/children/${childId}/overview`)
      return data.data
    },
  })
}

export function useParentChildAcademics(childId?: string) {
  return useQuery({
    queryKey: parentKeys.academics(childId ?? ''),
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentChildAcademics }>(`/v1/parent/children/${childId}/academics`)
      return data.data
    },
  })
}

export function useParentChildAttendance(childId?: string) {
  return useQuery({
    queryKey: parentKeys.attendance(childId ?? ''),
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentChildAttendance }>(`/v1/parent/children/${childId}/attendance`)
      return data.data
    },
  })
}

export function useParentChildBehavior(childId?: string) {
  return useQuery({
    queryKey: parentKeys.behavior(childId ?? ''),
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentChildBehavior }>(`/v1/parent/children/${childId}/behavior`)
      return data.data
    },
  })
}

export function useParentNotifications() {
  return useQuery({
    queryKey: parentKeys.notifications(),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentNotification[] }>('/v1/parent/notifications')
      return data.data
    },
  })
}

export function useParentAnnouncements() {
  return useQuery({
    queryKey: parentKeys.announcements(),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentAnnouncement[] }>('/v1/parent/announcements')
      return data.data
    },
  })
}

export function useParentMessages() {
  return useQuery({
    queryKey: parentKeys.messages(),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ParentMessagesResponse }>('/v1/parent/messages')
      return data.data
    },
  })
}

export function useSendParentMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { subject: string; body: string; grade_student_id?: string | null }) => {
      const { data } = await apiClient.post('/v1/parent/messages', payload)
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: parentKeys.messages() }),
  })
}

export async function downloadParentChildReport(childId: string, childName: string) {
  const { data } = await apiClient.get(`/v1/parent/children/${childId}/report`)
  const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${childName.replace(/\s+/g, '_')}_report.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
