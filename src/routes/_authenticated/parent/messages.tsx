import { createFileRoute } from '@tanstack/react-router'
import ParentMessagesPage from '@/pages/parent/ParentMessagesPage'

export const Route = createFileRoute('/_authenticated/parent/messages')({
  component: ParentMessagesPage,
})
