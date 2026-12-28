import { createFileRoute } from '@tanstack/react-router'
import ParentDashboardPage from '@/pages/parent/ParentDashboardPage'

export const Route = createFileRoute('/_authenticated/parent/dashboard')({
  component: ParentDashboardPage,
})
