import { Archive, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useAcademicYear } from '@/hooks/use-academic-year'

/**
 * Shown above page content whenever the selected year is not the active one.
 */
export function AcademicYearBanner() {
  const { t } = useTranslation()
  const { selected, active, isViewingActive, selectYear } = useAcademicYear()

  if (!selected || isViewingActive) return null

  const locked = selected.is_locked
  const Icon = selected.status === 'archived' ? Archive : Lock

  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {locked
          ? t('academicYears.banner.readOnly', {
              defaultValue: 'You are viewing {{name}} ({{status}}). Its records are read-only.',
              name: selected.name,
              status: t(`academicYears.status.${selected.status}`, selected.status),
            })
          : t('academicYears.banner.notActive', {
              defaultValue: 'You are viewing {{name}}, which is not the active academic year.',
              name: selected.name,
            })}
      </span>
      {active && (
        <Button size="sm" variant="outline" className="h-7" onClick={() => selectYear(active.id)}>
          {t('academicYears.banner.backToActive', {
            defaultValue: 'Back to {{name}}',
            name: active.name,
          })}
        </Button>
      )}
    </div>
  )
}
