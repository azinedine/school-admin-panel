/**
 * Academic Years API hooks (TanStack Query).
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { gradeKeys } from '@/features/grades/api/use-grades'
import type {
    AcademicYear,
    CreateAcademicYearRequest,
    ExecuteTransitionRequest,
    TransitionPreview,
    TransitionResult,
    UpdateAcademicYearRequest,
} from '../types'

export const academicYearKeys = {
    all: ['academic-years'] as const,
    list: (withArchived: boolean) => [...academicYearKeys.all, 'list', withArchived] as const,
    preview: (fromId: number, toId: number) => [...academicYearKeys.all, 'preview', fromId, toId] as const,
}

export function useAcademicYears(withArchived = false) {
    return useQuery({
        queryKey: academicYearKeys.list(withArchived),
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: AcademicYear[] }>('/v1/academic-years', {
                params: withArchived ? { with_archived: 1 } : {},
            })
            return data.data
        },
    })
}

/** Anything that changes a year's status or class set must refresh grades data too. */
function useInvalidateAll() {
    const qc = useQueryClient()
    return () => {
        qc.invalidateQueries({ queryKey: academicYearKeys.all })
        qc.invalidateQueries({ queryKey: gradeKeys.all })
    }
}

export function useCreateAcademicYear() {
    const invalidate = useInvalidateAll()
    return useMutation({
        mutationFn: async (payload: CreateAcademicYearRequest) => {
            const { data } = await apiClient.post<{ data: AcademicYear }>('/v1/academic-years', payload)
            return data.data
        },
        onSuccess: invalidate,
    })
}

export function useUpdateAcademicYear() {
    const invalidate = useInvalidateAll()
    return useMutation({
        mutationFn: async ({ id, ...payload }: UpdateAcademicYearRequest & { id: number }) => {
            const { data } = await apiClient.put<{ data: AcademicYear }>(`/v1/academic-years/${id}`, payload)
            return data.data
        },
        onSuccess: invalidate,
    })
}

export type AcademicYearAction = 'activate' | 'close' | 'archive' | 'unarchive'

export function useAcademicYearAction() {
    const invalidate = useInvalidateAll()
    return useMutation({
        mutationFn: async ({ id, action }: { id: number; action: AcademicYearAction }) => {
            const { data } = await apiClient.post<{ data: AcademicYear }>(`/v1/academic-years/${id}/${action}`)
            return data.data
        },
        onSuccess: invalidate,
    })
}

export function useDeleteAcademicYear() {
    const invalidate = useInvalidateAll()
    return useMutation({
        mutationFn: async (id: number) => {
            await apiClient.delete(`/v1/academic-years/${id}`)
        },
        onSuccess: invalidate,
    })
}

export function useTransitionPreview(fromId?: number, toId?: number) {
    return useQuery({
        queryKey: academicYearKeys.preview(fromId ?? 0, toId ?? 0),
        enabled: !!fromId && !!toId,
        // A preview must always reflect the current database state.
        staleTime: 0,
        gcTime: 0,
        queryFn: async () => {
            const { data } = await apiClient.get<{ data: TransitionPreview }>(
                `/v1/academic-years/${fromId}/transition/preview`,
                { params: { to_year_id: toId } }
            )
            return data.data
        },
    })
}

export function useExecuteTransition() {
    const invalidate = useInvalidateAll()
    return useMutation({
        mutationFn: async ({ fromId, payload }: { fromId: number; payload: ExecuteTransitionRequest }) => {
            const { data } = await apiClient.post<{ data: TransitionResult }>(
                `/v1/academic-years/${fromId}/transition`,
                payload
            )
            return data.data
        },
        onSuccess: invalidate,
    })
}
