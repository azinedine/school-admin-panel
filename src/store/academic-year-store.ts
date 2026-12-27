/**
 * Academic Year Store
 *
 * Client-side selection only (which year the user is looking at).
 * The list of years and their statuses are server state (TanStack Query).
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { settingsStorage } from './storage'

interface AcademicYearState {
    /** null = follow the institution's active year */
    selectedYearId: number | null
    showArchived: boolean
}

interface AcademicYearActions {
    selectYear: (id: number | null) => void
    setShowArchived: (show: boolean) => void
}

export const useAcademicYearStore = create<AcademicYearState & AcademicYearActions>()(
    persist(
        (set) => ({
            selectedYearId: null,
            showArchived: false,
            selectYear: (id) => set({ selectedYearId: id }),
            setShowArchived: (show) => set({ showArchived: show }),
        }),
        {
            name: 'academic-year-selection',
            storage: createJSONStorage(() => settingsStorage),
        }
    )
)
