import { createFileRoute } from '@tanstack/react-router'
import ParentGradesPage from '@/pages/parent/ParentGradesPage'

export const Route = createFileRoute('/_authenticated/parent/grades')({
  component: ParentGradesPage,
})
