import { Calendar, Check, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAcademicYear } from '@/hooks/use-academic-year'
import { AcademicYearStatusBadge } from './AcademicYearStatusBadge'

/**
 * Global academic year selector. Always shows the year being viewed together with its status,
 * so an archived/closed year can never be mistaken for the active one.
 * Renders nothing for legacy accounts that have no academic years.
 */
export function AcademicYearSelector() {
  const { t } = useTranslation()
  const { years, selected, showArchived, selectYear, setShowArchived, hasYears } = useAcademicYear()

  if (!hasYears || !selected) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 h-8 sm:h-9"
          aria-label={t('academicYears.selector.label', 'Academic year')}
        >
          <Calendar className="h-4 w-4" />
          <span className="font-medium">{selected.name}</span>
          <AcademicYearStatusBadge status={selected.status} />
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel>{t('academicYears.selector.label', 'Academic year')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {years.map((year) => (
          <DropdownMenuItem
            key={year.id}
            onSelect={() => selectYear(year.id)}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2">
              <Check className={year.id === selected.id ? 'h-4 w-4' : 'h-4 w-4 opacity-0'} />
              <span className={year.is_active ? 'font-semibold' : ''}>{year.name}</span>
            </span>
            <AcademicYearStatusBadge status={year.status} />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={showArchived} onCheckedChange={(c) => setShowArchived(!!c)}>
          {t('academicYears.selector.showArchived', 'Show archived years')}
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
