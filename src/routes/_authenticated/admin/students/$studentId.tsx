import { createFileRoute } from '@tanstack/react-router'
import StudentProfilePage from '@/pages/StudentProfilePage'

function AdminStudentProfileRoute() {
  const { studentId } = Route.useParams()
  return <StudentProfilePage studentId={studentId} />
}

export const Route = createFileRoute('/_authenticated/admin/students/$studentId')({
  component: AdminStudentProfileRoute,
})
