import { createFileRoute } from '@tanstack/react-router'
import AcademicYearsPage from '@/pages/AcademicYearsPage'

export const Route = createFileRoute('/_authenticated/admin/academic-years')({
  component: AcademicYearsPage,
})
