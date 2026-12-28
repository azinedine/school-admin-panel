import { createFileRoute } from '@tanstack/react-router'
import AiTeacherAssistantPage from '@/pages/AiTeacherAssistantPage'

export const Route = createFileRoute('/_authenticated/teacher/ai-assistant')({
  component: AiTeacherAssistantPage,
})
