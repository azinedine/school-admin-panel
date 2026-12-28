import { createFileRoute } from '@tanstack/react-router'
import ParentChildrenPage from '@/pages/parent/ParentChildrenPage'

export const Route = createFileRoute('/_authenticated/parent/children')({
  component: ParentChildrenPage,
})
