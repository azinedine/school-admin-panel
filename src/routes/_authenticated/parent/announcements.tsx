import { createFileRoute } from '@tanstack/react-router'
import ParentAnnouncementsPage from '@/pages/parent/ParentAnnouncementsPage'

export const Route = createFileRoute('/_authenticated/parent/announcements')({
  component: ParentAnnouncementsPage,
})
