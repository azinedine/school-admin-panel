import { useMemo } from 'react'
import { useParentChildren } from '@/features/parent-portal'
import { useParentStore } from '@/store/parent-store'

/**
 * Resolves the currently selected child strictly against the server-verified
 * list of linked children. Never trusts stale client IDs.
 */
export function useParentChild() {
  const { selectedChildId, selectChild } = useParentStore()
  const { data: children = [], isLoading, isError } = useParentChildren()

  return useMemo(() => {
    const selected = children.find((c) => c.id === selectedChildId) ?? children[0] ?? null
    return {
      children,
      selected,
      isLoading,
      isError,
      selectChild,
    }
  }, [children, selectedChildId, isLoading, isError, selectChild])
}
