import { createFileRoute } from '@tanstack/react-router'
import TeacherCompetenciesPage from '@/pages/TeacherCompetenciesPage'

export const Route = createFileRoute('/_authenticated/teacher/competencies')({
  component: TeacherCompetenciesPage,
})
