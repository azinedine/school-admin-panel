import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export interface EducationLevelOption {
  value: 'middle' | 'secondary'
  code: string
  label_ar: string
  label_fr: string
  label_en: string
}

export interface Wilaya {
  id: number
  code: string
  name: string
  name_fr?: string
  name_ar: string | null
  municipalities_count?: number
  institutions_count?: number
}

export interface Municipality {
  id: number
  code?: string | null
  wilaya_id: number
  name: string
  name_fr?: string
  name_ar: string | null
  wilaya?: Wilaya
  institutions_count?: number
}

export interface Institution {
  id: number
  code?: string | null
  national_identifier?: string | null
  wilaya_id: number
  municipality_id: number
  commune_id?: number
  name: string
  name_fr?: string
  name_ar: string | null
  address: string | null
  latitude?: number | null
  longitude?: number | null
  source?: string | null
  source_reference?: string | null
  phone: string | null
  email: string | null
  type: 'primary' | 'middle' | 'secondary' | 'university' | 'vocational' | 'other'
  institution_type?: string
  is_active: boolean
  is_verified?: boolean
  verification_status?: string
  verification_notes?: string | null
  wilaya?: Wilaya
  municipality?: Municipality
  created_at: string
  updated_at: string
  deleted_at?: string
}

interface InstitutionsResponse {
  success: boolean
  data: Institution[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

interface InstitutionResponse {
  success: boolean
  data: Institution
}

interface WilayasResponse {
  success: boolean
  data: Wilaya[]
}

interface MunicipalitiesResponse {
  success: boolean
  data: Municipality[]
}

interface InstitutionFilters {
  wilaya_id?: number
  municipality_id?: number
  type?: string
  search?: string
  is_active?: boolean
  per_page?: number
  page?: number
}

interface CreateInstitutionData {
  wilaya_id: number
  municipality_id: number
  name: string
  name_ar?: string
  address?: string
  phone?: string
  email?: string
  type: string
  is_active?: boolean
}

// Fetch supported education levels (CEM / Lycée)
export function useEducationLevels() {
  return useQuery<EducationLevelOption[]>({
    queryKey: ['education-levels'],
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: EducationLevelOption[] }>('/v1/education-levels')
      return response.data.data
    },
    staleTime: 1000 * 60 * 60,
  })
}

// Fetch all wilayas (optionally scoped by institution type for counts)
export function useWilayas(type?: string) {
  return useQuery<Wilaya[]>({
    queryKey: ['wilayas', type ?? 'all'],
    queryFn: async () => {
      const params = type ? `?type=${encodeURIComponent(type)}` : ''
      const response = await apiClient.get<WilayasResponse>(`/v1/wilayas${params}`)
      return response.data.data
    },
    staleTime: 1000 * 60 * 60, // 1 hour (wilayas don't change)
  })
}

// Fetch municipalities (communes) for a wilaya
export function useMunicipalities(wilayaId: number | undefined, type?: string) {
  return useQuery<Municipality[]>({
    queryKey: ['municipalities', wilayaId, type ?? 'all'],
    queryFn: async () => {
      const params = type ? `?type=${encodeURIComponent(type)}` : ''
      const response = await apiClient.get<MunicipalitiesResponse>(`/v1/wilayas/${wilayaId}/communes${params}`)
      return response.data.data
    },
    enabled: !!wilayaId && Number.isFinite(wilayaId),
    staleTime: 1000 * 60 * 60, // 1 hour
  })
}

// Fetch institutions with filters
export function useInstitutions(filters: InstitutionFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery<InstitutionsResponse>({
    queryKey: ['institutions', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value))
        }
      })
      const response = await apiClient.get<InstitutionsResponse>(`/v1/institutions?${params.toString()}`)
      return response.data
    },
    enabled: options.enabled,
  })
}

// Fetch single institution
export function useInstitution(id: number) {
  return useQuery<Institution>({
    queryKey: ['institutions', id],
    queryFn: async () => {
      const response = await apiClient.get<InstitutionResponse>(`/v1/institutions/${id}`)
      return response.data.data
    },
    enabled: !!id,
  })
}

// Fetch institutions by commune and education level (server-side filtered, searchable, paginated)
export function useInstitutionsByCommune(
  communeId?: number,
  type?: string,
  options: { enabled?: boolean; search?: string; page?: number; perPage?: number } = {}
) {
  const { enabled = true, search = '', page = 1, perPage = 50 } = options

  return useQuery<InstitutionsResponse>({
    queryKey: ['institutions', 'commune', communeId, type ?? 'all', search, page, perPage],
    queryFn: async () => {
      if (!communeId) {
        return { success: true, data: [], meta: { current_page: 1, last_page: 1, per_page: perPage, total: 0 } }
      }

      const params = new URLSearchParams()
      if (type) params.append('type', type)
      if (search.trim()) params.append('search', search.trim())
      params.append('page', String(page))
      params.append('per_page', String(perPage))

      const response = await apiClient.get<InstitutionsResponse>(
        `/v1/communes/${communeId}/institutions?${params.toString()}`
      )
      return response.data
    },
    enabled: enabled && !!communeId && Number.isFinite(communeId),
    retry: false,
  })
}

export interface InstitutionDataQuality {
  summary: {
    total_institutions: number
    middle_count: number
    secondary_count: number
    unverified_count: number
    missing_location_count: number
    duplicate_groups_count: number
  }
  by_wilaya: Array<{
    id: number
    code: string
    name: string
    name_ar: string | null
    total_institutions: number
    middle_count: number
    secondary_count: number
    unverified_count: number
  }>
  top_communes: Array<{
    id: number
    name: string
    name_ar: string | null
    total_institutions: number
    middle_count: number
    secondary_count: number
    wilaya?: { id: number; code: string; name: string; name_ar: string | null }
  }>
  last_sync: {
    id: number
    source: string
    source_url: string | null
    total_records: number
    middle_count: number
    secondary_count: number
    created_count: number
    updated_count: number
    duplicate_count: number
    unmatched_count: number
    errors: string[] | null
    synced_at: string
  } | null
  attribution: string
}

export function useInstitutionDataQuality() {
  return useQuery<InstitutionDataQuality>({
    queryKey: ['institutions', 'data-quality'],
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: InstitutionDataQuality }>('/v1/institutions/data-quality')
      return response.data.data
    },
  })
}

export async function exportInstitutionsDataset(filters: InstitutionFilters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.append(key, String(value))
    }
  })
  const response = await apiClient.get<{ success: boolean; data: unknown }>(`/v1/institutions/export?${params.toString()}`)
  return response.data.data
}

// Fetch institutions by location (Wilaya + Municipality)
export function useInstitutionsByLocation(wilayaId?: number, municipalityId?: number, options: { enabled?: boolean } = {}) {
  return useQuery<InstitutionsResponse>({
    queryKey: ['institutions', 'location', wilayaId, municipalityId],
    queryFn: async () => {
      if (!wilayaId || !municipalityId) return { success: true, data: [], meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 } }
      
      const response = await apiClient.get<InstitutionsResponse>(
        `/v1/wilayas/${wilayaId}/municipalities/${municipalityId}/institutions`
      )
      return response.data
    },
    enabled: options.enabled && !!wilayaId && !!municipalityId,
    retry: false,
  })
}

// Create institution
export function useCreateInstitution() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: async (data: CreateInstitutionData) => {
      const response = await apiClient.post<InstitutionResponse>('/v1/institutions', data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] })
      toast.success(t('common.createSuccess'))
    },
    onError: (error: Error) => {
      toast.error(error.message || t('common.error'))
    },
  })
}

// Update institution
export function useUpdateInstitution() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<CreateInstitutionData> }) => {
      const response = await apiClient.put<InstitutionResponse>(`/v1/institutions/${id}`, data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] })
      toast.success(t('common.updateSuccess'))
    },
    onError: (error: Error) => {
      toast.error(error.message || t('common.error'))
    },
  })
}

// Delete institution
export function useDeleteInstitution() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/v1/institutions/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] })
      toast.success(t('common.deleteSuccess'))
    },
    onError: (error: Error) => {
      toast.error(error.message || t('common.error'))
    },
  })
}

// Restore institution
export function useRestoreInstitution() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.post(`/v1/institutions/${id}/restore`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] })
      toast.success(t('pages.institutions.restored'))
    },
    onError: (error: Error) => {
      toast.error(error.message || t('common.error'))
    },
  })
}
