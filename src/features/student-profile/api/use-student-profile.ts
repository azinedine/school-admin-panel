import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type {
  StudentAttendanceRecord,
  StudentDirectoryResponse,
  StudentDocument,
  StudentDocumentType,
  StudentNote,
  StudentNoteCategory,
  StudentProfileAcademics,
  StudentProfileAttendance,
  StudentProfileBehavior,
  StudentProfileDocuments,
  StudentProfileOverview,
  StudentProfileTimeline,
} from '../types'

export const studentProfileKeys = {
  all: ['student-profiles'] as const,
  directory: (params: Record<string, unknown>) => [...studentProfileKeys.all, 'directory', params] as const,
  profile: (id: string) => [...studentProfileKeys.all, id] as const,
  overview: (id: string) => [...studentProfileKeys.profile(id), 'overview'] as const,
  academics: (id: string) => [...studentProfileKeys.profile(id), 'academics'] as const,
  attendance: (id: string) => [...studentProfileKeys.profile(id), 'attendance'] as const,
  behavior: (id: string) => [...studentProfileKeys.profile(id), 'behavior'] as const,
  documents: (id: string) => [...studentProfileKeys.profile(id), 'documents'] as const,
  timeline: (id: string) => [...studentProfileKeys.profile(id), 'timeline'] as const,
}

export function useStudentDirectory(params: {
  search?: string
  academic_year_id?: number
  class_id?: string
  page?: number
  per_page?: number
}) {
  return useQuery({
    queryKey: studentProfileKeys.directory(params),
    queryFn: async () => {
      const { data } = await apiClient.get<StudentDirectoryResponse>('/v1/student-profiles', { params })
      return data
    },
  })
}

export function useStudentOverview(studentId: string) {
  return useQuery({
    queryKey: studentProfileKeys.overview(studentId),
    enabled: !!studentId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileOverview }>(`/v1/grade-students/${studentId}/profile`)
      return data.data
    },
  })
}

export function useStudentAcademics(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentProfileKeys.academics(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileAcademics }>(`/v1/grade-students/${studentId}/profile/academics`)
      return data.data
    },
  })
}

export function useStudentAttendance(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentProfileKeys.attendance(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileAttendance }>(`/v1/grade-students/${studentId}/profile/attendance`)
      return data.data
    },
  })
}

export function useStudentBehavior(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentProfileKeys.behavior(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileBehavior }>(`/v1/grade-students/${studentId}/profile/behavior`)
      return data.data
    },
  })
}

export function useStudentDocuments(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentProfileKeys.documents(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileDocuments }>(`/v1/grade-students/${studentId}/profile/documents`)
      return data.data
    },
  })
}

export function useStudentTimeline(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentProfileKeys.timeline(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentProfileTimeline }>(`/v1/grade-students/${studentId}/profile/timeline`)
      return data.data
    },
  })
}

function useInvalidateProfile(studentId: string) {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: studentProfileKeys.profile(studentId) })
}

export function useCreateAttendanceRecord(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async (payload: {
      id?: string
      term: 1 | 2 | 3
      date: string
      time?: string | null
      type: 'absence' | 'tardiness'
      justified?: boolean
      justification_reason?: string | null
    }) => {
      const { data } = await apiClient.post<{ data: StudentAttendanceRecord }>(
        `/v1/grade-students/${studentId}/attendance`,
        payload
      )
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateAttendanceRecord(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async ({
      recordId,
      ...payload
    }: {
      recordId: string
      justified?: boolean
      justification_reason?: string | null
    }) => {
      const { data } = await apiClient.patch<{ data: StudentAttendanceRecord }>(
        `/v1/attendance-records/${recordId}`,
        payload
      )
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteAttendanceRecord(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async (recordId: string) => {
      await apiClient.delete(`/v1/attendance-records/${recordId}`)
    },
    onSuccess: invalidate,
  })
}

export function useCreateStudentNote(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async (payload: { category: StudentNoteCategory; content: string; noted_on: string }) => {
      const { data } = await apiClient.post<{ data: StudentNote }>(`/v1/grade-students/${studentId}/notes`, payload)
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteStudentNote(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async (noteId: number) => {
      await apiClient.delete(`/v1/student-notes/${noteId}`)
    },
    onSuccess: invalidate,
  })
}

export function useUploadStudentDocument(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async ({ type, title, file }: { type: StudentDocumentType; title: string; file: File }) => {
      const form = new FormData()
      form.append('type', type)
      form.append('title', title)
      form.append('file', file)
      const { data } = await apiClient.post<{ data: StudentDocument }>(
        `/v1/grade-students/${studentId}/documents`,
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      )
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useDeleteStudentDocument(studentId: string) {
  const invalidate = useInvalidateProfile(studentId)
  return useMutation({
    mutationFn: async (docId: number) => {
      await apiClient.delete(`/v1/student-documents/${docId}`)
    },
    onSuccess: invalidate,
  })
}

export async function downloadStudentDocument(doc: StudentDocument) {
  const response = await apiClient.get(`/v1/student-documents/${doc.id}/download`, {
    responseType: 'blob',
  })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = doc.original_name
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
