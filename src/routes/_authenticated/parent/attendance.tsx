import { createFileRoute } from '@tanstack/react-router'
import ParentAttendancePage from '@/pages/parent/ParentAttendancePage'

export const Route = createFileRoute('/_authenticated/parent/attendance')({
  component: ParentAttendancePage,
})
