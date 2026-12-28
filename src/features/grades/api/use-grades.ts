/**
 * Grades API Hooks
 * 
 * React Query hooks for grades management CRUD operations.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type {
    GradeClass,
    GradeStudent,
    CreateGradeClassRequest,
    UpdateGradeClassRequest,
    CreateStudentRequest,
    BatchCreateStudentsRequest,
    UpdateStudentRequest,
    UpdateGradeRequest,
    BatchUpdateGradesRequest,
    ReorderStudentsRequest,
    MoveStudentRequest,
    UpdatePedagogicalTrackingRequest,
    GradingRule,
    ClassGradeReport,
    GradeAuditItem,
} from '../types'

// Query Keys
export const gradeKeys = {
    all: ['grades'] as const,
    classes: (year?: string, yearId?: number) => [...gradeKeys.all, 'classes', year, yearId] as const,
    class: (id: string) => [...gradeKeys.all, 'class', id] as const,
    students: (classId: string, term: number) => [...gradeKeys.all, 'students', classId, term] as const,
    rules: () => [...gradeKeys.all, 'rules'] as const,
    report: (classId: string) => [...gradeKeys.all, 'report', classId] as const,
    audits: (studentId: string, term?: number) => [...gradeKeys.all, 'audits', studentId, term] as const,
}

// ============ Grade Classes ============

export function useGradeClasses(year?: string, yearId?: number) {
    return useQuery({
        queryKey: gradeKeys.classes(year, yearId),
        queryFn: async () => {
            // Prefer the academic year id; the legacy name filter remains for accounts without academic years.
            const params = yearId ? { academic_year_id: yearId } : year ? { year } : {}
            const { data } = await apiClient.get<{ data: GradeClass[] }>('/v1/grade-classes', { params })
            return data.data
        },
    })
}

export function useGradeClass(id: string) {
    return useQuery({
        queryKey: gradeKeys.class(id),
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: GradeClass }>(`/v1/grade-classes/${id}`)
            return data.data
        },
        enabled: !!id,
    })
}

export function useCreateGradeClass() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (request: CreateGradeClassRequest) => {
            const { data } = await apiClient.post<{ data: GradeClass }>('/v1/grade-classes', request)
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useUpdateGradeClass() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...request }: UpdateGradeClassRequest & { id: string }) => {
            const { data } = await apiClient.put<{ data: GradeClass }>(`/v1/grade-classes/${id}`, request)
            return data.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.class(variables.id) })
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useDeleteGradeClass() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/v1/grade-classes/${id}`)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useDeleteAllGradeClasses() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async () => {
            const { data } = await apiClient.delete<{ deleted_count: number }>('/v1/grade-classes')
            return data.deleted_count
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

// ============ Grade Students ============

export function useGradeStudents(classId: string, term: number) {
    return useQuery({
        queryKey: gradeKeys.students(classId, term),
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: GradeStudent[] }>(
                `/v1/grade-classes/${classId}/students`,
                { params: { term } }
            )
            return data.data
        },
        enabled: !!classId,
    })
}

export function useCreateStudent() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ classId, ...request }: CreateStudentRequest & { classId: string }) => {
            const { data } = await apiClient.post<{ data: GradeStudent }>(
                `/v1/grade-classes/${classId}/students`,
                request
            )
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useBatchCreateStudents() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ classId, students }: BatchCreateStudentsRequest & { classId: string }) => {
            const { data } = await apiClient.post<{ data: GradeStudent[] }>(
                `/v1/grade-classes/${classId}/students/batch`,
                { students }
            )
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useUpdateStudent() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ studentId, ...request }: UpdateStudentRequest & { studentId: string }) => {
            const { data } = await apiClient.put<{ data: GradeStudent }>(
                `/v1/grade-students/${studentId}`,
                request
            )
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useDeleteStudent() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (studentId: string) => {
            await apiClient.delete(`/v1/grade-students/${studentId}`)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useMoveStudent() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ studentId, ...request }: MoveStudentRequest & { studentId: string }) => {
            const { data } = await apiClient.post<{ data: GradeStudent }>(
                `/v1/grade-students/${studentId}/move`,
                request
            )
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useReorderStudents() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ classId, order }: ReorderStudentsRequest & { classId: string }) => {
            await apiClient.post(`/v1/grade-classes/${classId}/students/reorder`, { order })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

// ============ Student Grades ============

export function useUpdateGrade() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ studentId, ...request }: UpdateGradeRequest & { studentId: string }) => {
            const { data } = await apiClient.put(`/v1/grade-students/${studentId}/grades`, request)
            return data.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useBatchUpdateGrades() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (request: BatchUpdateGradesRequest) => {
            const { data } = await apiClient.post('/v1/grades/batch', request)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

// ============ Pedagogical Tracking ============

export function useUpdatePedagogicalTracking() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ studentId, ...request }: UpdatePedagogicalTrackingRequest & { studentId: string }) => {
            const { data } = await apiClient.put<{ data: Partial<GradeStudent> }>(
                `/v1/grade-students/${studentId}/tracking`,
                request
            )
            return data.data
        },
        onMutate: async (variables) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: gradeKeys.all })

            // Snapshot the previous value for all students queries
            const previousData = queryClient.getQueriesData({ queryKey: gradeKeys.all })

            // Optimistically update the cache
            queryClient.setQueriesData(
                { queryKey: gradeKeys.all },
                (old: GradeStudent[] | undefined) => {
                    if (!old || !Array.isArray(old)) return old
                    return old.map((student) => {
                        if (student.id === variables.studentId) {
                            return {
                                ...student,
                                ...(variables.oral_interrogation !== undefined && {
                                    oral_interrogation: variables.oral_interrogation,
                                    last_interrogation_at: variables.oral_interrogation ? new Date().toISOString() : student.last_interrogation_at,
                                }),
                                ...(variables.notebook_checked !== undefined && {
                                    notebook_checked: variables.notebook_checked,
                                    last_notebook_check_at: variables.notebook_checked ? new Date().toISOString() : student.last_notebook_check_at,
                                }),
                            }
                        }
                        return student
                    })
                }
            )

            return { previousData }
        },
        onError: (_err, _variables, context) => {
            // Rollback on error
            if (context?.previousData) {
                context.previousData.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data)
                })
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: gradeKeys.all })
        },
    })
}

export function useGradingRules() {
    return useQuery({
        queryKey: gradeKeys.rules(),
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: GradingRule }>('/v1/grading-rules')
            return data.data
        },
    })
}

export function useClassGradeReport(classId: string, enabled = true) {
    return useQuery({
        queryKey: gradeKeys.report(classId),
        enabled: !!classId && enabled,
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: ClassGradeReport }>(`/v1/grade-classes/${classId}/report`)
            return data.data
        },
    })
}

export function useStudentGradeAudits(studentId?: string, term?: number) {
    return useQuery({
        queryKey: gradeKeys.audits(studentId ?? '', term),
        enabled: !!studentId,
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: GradeAuditItem[] }>(
                `/v1/grade-students/${studentId}/grade-audits`,
                { params: term ? { term } : {} }
            )
            return data.data
        },
    })
}
