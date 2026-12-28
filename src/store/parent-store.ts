import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { settingsStorage } from './storage'

interface ParentState {
  selectedChildId: string | null
  selectChild: (id: string | null) => void
}

export const useParentStore = create<ParentState>()(
  persist(
    (set) => ({
      selectedChildId: null,
      selectChild: (id) => set({ selectedChildId: id }),
    }),
    {
      name: 'parent-child-selection',
      storage: createJSONStorage(() => settingsStorage),
    }
  )
)
