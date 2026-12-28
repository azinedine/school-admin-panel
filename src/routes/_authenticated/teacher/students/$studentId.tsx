import { createFileRoute } from '@tanstack/react-router'
import StudentProfilePage from '@/pages/StudentProfilePage'

function TeacherStudentProfileRoute() {
  const { studentId } = Route.useParams()
  return <StudentProfilePage studentId={studentId} />
}

export const Route = createFileRoute('/_authenticated/teacher/students/$studentId')({
  component: TeacherStudentProfileRoute,
})
