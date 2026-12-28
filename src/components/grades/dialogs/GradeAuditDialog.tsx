import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudentGradeAudits } from '@/features/grades/api/use-grades'

export function GradeAuditDialog({
  open,
  onOpenChange,
  studentId,
  studentName,
  term,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  studentId?: string
  studentName?: string
  term: number
}) {
  const { t } = useTranslation()
  const { data: audits = [], isLoading } = useStudentGradeAudits(open ? studentId : undefined, term)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            {t('pages.grades.audit.title', 'Grade Modification History')} {studentName ? `· ${studentName}` : ''}
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : audits.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            {t('pages.grades.audit.empty', 'No modifications recorded for this term.')}
          </p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {audits.map((a) => (
              <div key={a.id} className="rounded-md border p-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline">{t(`pages.grades.table.${a.field}`, a.field)}</Badge>
                    <span>{a.previous_value ?? '—'} → <strong>{a.new_value}</strong></span>
                  </div>
                  <span className="text-muted-foreground">{a.changed_at.slice(0, 16).replace('T', ' ')}</span>
                </div>
                {a.reason && <p className="text-muted-foreground">{t('competencies.evaluate.reason', 'Reason')}: {a.reason}</p>}
                {a.changed_by && <p className="text-muted-foreground">{a.changed_by}</p>}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
