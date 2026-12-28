import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { AdminDashboardData } from '../types'

export const adminDashboardKeys = {
  all: ['admin-dashboard'] as const,
  byYear: (academicYearId?: number) => [...adminDashboardKeys.all, academicYearId ?? 'active'] as const,
}

export function useAdminDashboard(academicYearId?: number) {
  return useQuery({
    queryKey: adminDashboardKeys.byYear(academicYearId),
    staleTime: 1000 * 60, // 1 minute cache to avoid redundant reloads
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: AdminDashboardData }>('/v1/admin/dashboard', {
        params: academicYearId ? { academic_year_id: academicYearId } : {},
      })
      return data.data
    },
  })
}
