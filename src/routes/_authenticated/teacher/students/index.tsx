import { createFileRoute } from '@tanstack/react-router'
import StudentDirectoryPage from '@/pages/StudentDirectoryPage'

export const Route = createFileRoute('/_authenticated/teacher/students/')({
  component: StudentDirectoryPage,
})
