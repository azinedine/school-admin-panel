import { useMemo } from 'react'
import { useAcademicYears } from '@/features/academic-years'
import { useAcademicYearStore } from '@/store/academic-year-store'

/**
 * The academic year the user is currently working in.
 *
 * - `selected`  : the year chosen in the selector (falls back to the active year, then the newest)
 * - `active`    : the institution's active year
 * - `isReadOnly`: true when viewing a closed/archived year (backend refuses writes there too)
 * - `hasYears`  : false for legacy accounts without institution/years (UI falls back to legacy behaviour)
 */
export function useAcademicYear() {
    const { selectedYearId, showArchived, selectYear, setShowArchived } = useAcademicYearStore()
    const { data: years = [], isLoading } = useAcademicYears(showArchived)

    return useMemo(() => {
        const active = years.find((y) => y.is_active) ?? null
        const selected = years.find((y) => y.id === selectedYearId) ?? active ?? years[0] ?? null
        return {
            years,
            active,
            selected,
            isLoading,
            hasYears: years.length > 0,
            isViewingActive: !!selected && selected.is_active,
            isReadOnly: !!selected && selected.is_locked,
            showArchived,
            selectYear,
            setShowArchived,
        }
    }, [years, selectedYearId, showArchived, isLoading, selectYear, setShowArchived])
}
