import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type {
  ClassCompetencyAnalytics,
  ClassStudentEvaluationRow,
  Competency,
  CompetencyEvaluationAudit,
  CompetencyLevel,
  LearningDomain,
  RemediationActivity,
  RemediationStatus,
  StudentCompetencyProgress,
} from '../types'

export const competencyKeys = {
  all: ['competencies'] as const,
  domains: (filters?: Record<string, unknown>) => [...competencyKeys.all, 'domains', filters] as const,
  list: (filters?: Record<string, unknown>) => [...competencyKeys.all, 'list', filters] as const,
  classEvals: (classId: string, competencyId: number, term: number) =>
    [...competencyKeys.all, 'class-evals', classId, competencyId, term] as const,
  audits: (evalId: number) => [...competencyKeys.all, 'audits', evalId] as const,
  studentProgress: (studentId: string) => [...competencyKeys.all, 'student-progress', studentId] as const,
  analytics: (classId: string, term?: number) => [...competencyKeys.all, 'analytics', classId, term] as const,
  remediations: (classId: string) => [...competencyKeys.all, 'remediations', classId] as const,
}

export function useLearningDomains(filters?: { subject_id?: number; level_id?: number }) {
  return useQuery({
    queryKey: competencyKeys.domains(filters),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: LearningDomain[] }>('/v1/learning-domains', { params: filters })
      return data.data
    },
  })
}

export function useCreateLearningDomain() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      subject_id: number
      level_id: number
      name: string
      name_ar?: string
      description?: string
    }) => {
      const { data } = await apiClient.post<{ data: LearningDomain }>('/v1/learning-domains', payload)
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useDeleteLearningDomain() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/learning-domains/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useCompetencyList(filters?: { subject_id?: number; level_id?: number; learning_domain_id?: number }) {
  return useQuery({
    queryKey: competencyKeys.list(filters),
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: Competency[] }>('/v1/competencies', { params: filters })
      return data.data
    },
  })
}

export function useCreateCompetency() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      learning_domain_id: number
      code?: string
      title: string
      title_ar?: string
      description?: string
    }) => {
      const { data } = await apiClient.post<{ data: Competency }>('/v1/competencies', payload)
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useDeleteCompetency() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/competencies/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useAddObjective() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ competencyId, title, title_ar }: { competencyId: number; title: string; title_ar?: string }) => {
      const { data } = await apiClient.post(`/v1/competencies/${competencyId}/objectives`, { title, title_ar })
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useDeleteObjective() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/competency-objectives/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useAddCriterion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      competencyId,
      title,
      title_ar,
      competency_objective_id,
    }: {
      competencyId: number
      title: string
      title_ar?: string
      competency_objective_id?: number | null
    }) => {
      const { data } = await apiClient.post(`/v1/competencies/${competencyId}/criteria`, {
        title,
        title_ar,
        competency_objective_id,
      })
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useDeleteCriterion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/competency-criteria/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useClassCompetencyEvaluations(classId?: string, competencyId?: number, term?: number) {
  return useQuery({
    queryKey: competencyKeys.classEvals(classId ?? '', competencyId ?? 0, term ?? 1),
    enabled: !!classId && !!competencyId && !!term,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ClassStudentEvaluationRow[] }>(
        `/v1/grade-classes/${classId}/competency-evaluations`,
        { params: { competency_id: competencyId, term } }
      )
      return data.data
    },
  })
}

export function useBulkEvaluateCompetency(classId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      competency_id: number
      term: number
      reason?: string
      evaluations: { grade_student_id: string; level: CompetencyLevel; observation?: string | null }[]
    }) => {
      const { data } = await apiClient.post(`/v1/grade-classes/${classId}/competency-evaluations/bulk`, payload)
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.all }),
  })
}

export function useEvaluationAudits(evaluationId?: number) {
  return useQuery({
    queryKey: competencyKeys.audits(evaluationId ?? 0),
    enabled: !!evaluationId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: CompetencyEvaluationAudit[] }>(
        `/v1/competency-evaluations/${evaluationId}/audits`
      )
      return data.data
    },
  })
}

export function useStudentCompetencyProgress(studentId: string, enabled = true) {
  return useQuery({
    queryKey: competencyKeys.studentProgress(studentId),
    enabled: !!studentId && enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: StudentCompetencyProgress }>(
        `/v1/grade-students/${studentId}/competency-progress`
      )
      return data.data
    },
  })
}

export function useClassCompetencyAnalytics(classId?: string, term?: number) {
  return useQuery({
    queryKey: competencyKeys.analytics(classId ?? '', term),
    enabled: !!classId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ClassCompetencyAnalytics }>(
        `/v1/grade-classes/${classId}/competency-analytics`,
        { params: term ? { term } : {} }
      )
      return data.data
    },
  })
}

export function useRemediations(classId?: string) {
  return useQuery({
    queryKey: competencyKeys.remediations(classId ?? ''),
    enabled: !!classId,
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: RemediationActivity[] }>(
        `/v1/grade-classes/${classId}/remediations`
      )
      return data.data
    },
  })
}

export function useCreateRemediation(classId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      competency_id: number
      title: string
      description?: string
      activity_date: string
      status?: RemediationStatus
      student_ids: string[]
    }) => {
      const { data } = await apiClient.post<{ data: RemediationActivity }>(
        `/v1/grade-classes/${classId}/remediations`,
        payload
      )
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.remediations(classId) }),
  })
}

export function useUpdateRemediationStatus(classId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: RemediationStatus }) => {
      const { data } = await apiClient.patch<{ data: RemediationActivity }>(`/v1/remediations/${id}`, { status })
      return data.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: competencyKeys.remediations(classId) }),
  })
}

export function useUpdateRemediationStudentProgress(classId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      activityId,
      studentId,
      ...payload
    }: {
      activityId: number
      studentId: string
      post_level?: CompetencyLevel | null
      notes?: string | null
      completed?: boolean
      term?: number | null
    }) => {
      const { data } = await apiClient.patch(
        `/v1/remediations/${activityId}/students/${studentId}`,
        payload
      )
      return data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: competencyKeys.remediations(classId) })
      qc.invalidateQueries({ queryKey: competencyKeys.all })
    },
  })
}
