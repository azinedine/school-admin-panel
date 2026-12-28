import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { CompetencyLevel } from '@/features/competencies'

const STYLES: Record<CompetencyLevel, string> = {
  non_acquired: 'bg-red-100 text-red-800 hover:bg-red-100 border-transparent dark:bg-red-950 dark:text-red-200',
  in_progress: 'bg-amber-100 text-amber-800 hover:bg-amber-100 border-transparent dark:bg-amber-950 dark:text-amber-200',
  acquired: 'bg-blue-100 text-blue-800 hover:bg-blue-100 border-transparent dark:bg-blue-950 dark:text-blue-200',
  mastered: 'bg-green-600 text-white hover:bg-green-600 border-transparent',
}

const DEFAULTS: Record<CompetencyLevel, string> = {
  non_acquired: 'Non Acquired',
  in_progress: 'In Progress',
  acquired: 'Acquired',
  mastered: 'Mastered',
}

export function CompetencyLevelBadge({ level, className }: { level: CompetencyLevel; className?: string }) {
  const { t } = useTranslation()
  return (
    <Badge className={cn('text-xs font-medium', STYLES[level], className)}>
      {t(`competencies.levels.${level}`, DEFAULTS[level])}
    </Badge>
  )
}
