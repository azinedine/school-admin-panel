import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { AiGeneration, AiLanguage, AiUsageInfo } from '../types'

export const aiKeys = {
  all: ['ai-assistant'] as const,
  usage: () => [...aiKeys.all, 'usage'] as const,
  history: () => [...aiKeys.all, 'history'] as const,
}

export function useAiUsage() {
  return useQuery({
    queryKey: aiKeys.usage(),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: AiUsageInfo }>('/v1/ai-assistant/usage')
      return data.data
    },
  })
}

export function useAiHistory() {
  return useQuery({
    queryKey: aiKeys.history(),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: AiGeneration[] }>('/v1/ai-assistant/history')
      return data.data
    },
  })
}

function useInvalidateAi() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: aiKeys.all })
}

export function useGenerateLessonPrep() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (payload: {
      subject: string
      level: string
      topic: string
      learning_unit?: string
      duration_minutes?: number
      competency_id?: number | null
      language: AiLanguage
    }) => {
      const { data } = await apiClient.post<{ data: AiGeneration }>('/v1/ai-assistant/lesson-preparation', payload, { timeout: 50000 })
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useGenerateAssessment() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (payload: {
      subject: string
      level: string
      topic: string
      assessment_type: 'quiz' | 'test' | 'exam'
      question_types: string[]
      difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
      question_count: number
      language: AiLanguage
    }) => {
      const { data } = await apiClient.post<{ data: AiGeneration }>('/v1/ai-assistant/assessment', payload, { timeout: 50000 })
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useGenerateEducationalContent() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (payload: {
      subject: string
      level: string
      topic: string
      content_type: 'revision_exercises' | 'remediation_activities' | 'differentiated_exercises'
      target_group: 'struggling' | 'average' | 'advanced' | 'mixed'
      competency_id?: number | null
      language: AiLanguage
    }) => {
      const { data } = await apiClient.post<{ data: AiGeneration }>('/v1/ai-assistant/educational-content', payload, { timeout: 50000 })
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useAnalyzeStudent() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (payload: { grade_student_id: string; language: AiLanguage }) => {
      const { data } = await apiClient.post<{ data: AiGeneration }>('/v1/ai-assistant/student-analysis', payload, { timeout: 50000 })
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateAiDraft() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async ({ id, edited_content }: { id: number; edited_content: Record<string, unknown> }) => {
      const { data } = await apiClient.patch<{ data: AiGeneration }>(`/v1/ai-assistant/generations/${id}`, { edited_content })
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useApproveAiDraft() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await apiClient.post<{ data: AiGeneration }>(`/v1/ai-assistant/generations/${id}/approve`)
      return data.data
    },
    onSuccess: invalidate,
  })
}

export function useSaveAiAsLessonPrep() {
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await apiClient.post(`/v1/ai-assistant/generations/${id}/save-lesson-prep`)
      return data
    },
  })
}

export function useDiscardAiDraft() {
  const invalidate = useInvalidateAi()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/ai-assistant/generations/${id}`)
    },
    onSuccess: invalidate,
  })
}
