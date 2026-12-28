export type AiFeature = 'lesson_prep' | 'assessment' | 'educational_content' | 'student_analysis'
export type AiStatus = 'draft' | 'approved' | 'discarded' | 'failed'
export type AiLanguage = 'ar' | 'fr' | 'en'

export interface AiUsageInfo {
  enabled: boolean
  configured: boolean
  provider: string
  model: string
  daily_limit: number
  used_today: number
  remaining_today: number
}

export interface AiGeneration {
  id: number
  feature: AiFeature
  provider: string
  model: string
  language: AiLanguage
  input_params: Record<string, unknown>
  content: Record<string, unknown> | null
  generated_content: Record<string, unknown> | null
  edited_content: Record<string, unknown> | null
  status: AiStatus
  is_ai_generated: true
  requires_teacher_approval: boolean
  ai_disclaimer: string
  prompt_tokens: number
  completion_tokens: number
  approved_at: string | null
  created_at: string
}
