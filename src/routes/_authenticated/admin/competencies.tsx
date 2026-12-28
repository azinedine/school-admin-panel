import { createFileRoute } from '@tanstack/react-router'
import CompetencyFrameworkPage from '@/pages/CompetencyFrameworkPage'

export const Route = createFileRoute('/_authenticated/admin/competencies')({
  component: CompetencyFrameworkPage,
})
