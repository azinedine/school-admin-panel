import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { AcademicYearStatus } from '@/features/academic-years'

const STYLES: Record<AcademicYearStatus, string> = {
  active: 'bg-green-600 text-white hover:bg-green-600 border-transparent',
  draft: 'bg-blue-100 text-blue-800 hover:bg-blue-100 border-transparent dark:bg-blue-950 dark:text-blue-200',
  closed: 'bg-amber-100 text-amber-800 hover:bg-amber-100 border-transparent dark:bg-amber-950 dark:text-amber-200',
  archived: 'bg-muted text-muted-foreground hover:bg-muted border-transparent',
}

const DEFAULTS: Record<AcademicYearStatus, string> = {
  active: 'Active',
  draft: 'Draft',
  closed: 'Closed',
  archived: 'Archived',
}

export function AcademicYearStatusBadge({
  status,
  className,
}: {
  status: AcademicYearStatus
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <Badge className={cn('text-[10px] px-1.5 py-0 font-medium', STYLES[status], className)}>
      {t(`academicYears.status.${status}`, DEFAULTS[status])}
    </Badge>
  )
}
