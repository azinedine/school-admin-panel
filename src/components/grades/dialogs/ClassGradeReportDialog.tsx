import { Award, BarChart3, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useClassGradeReport } from '@/features/grades/api/use-grades'

export function ClassGradeReportDialog({
  open,
  onOpenChange,
  classId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  classId: string
}) {
  const { t } = useTranslation()
  const { data, isLoading } = useClassGradeReport(classId, open)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              {t('pages.grades.report.title', 'Class Performance Report')}
            </DialogTitle>
            {data && (
              <DialogDescription>
                {data.class.name} · {data.class.subject || '—'} · Coeff: {data.class.coefficient} · {data.class.academic_year}
              </DialogDescription>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
            <Printer className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
            {t('studentProfile.documents.printReport', 'Print')}
          </Button>
        </DialogHeader>

        {isLoading || !data ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-4">
            {/* Summary + Trimester Comparison */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-md border p-3 text-center">
                <div className="text-xs text-muted-foreground">{t('pages.grades.report.annualAvg', 'Class Annual Avg.')}</div>
                <div className="text-xl font-bold mt-1">
                  {data.summary.class_annual_average !== null ? `${data.summary.class_annual_average}/20` : '—'}
                </div>
              </div>
              {data.trimester_comparisons.map((tr) => (
                <div key={tr.term} className="rounded-md border p-3 text-center">
                  <div className="text-xs text-muted-foreground">{t(`pages.grades.term${tr.term}`, `Term ${tr.term}`)}</div>
                  <div className="text-xl font-bold mt-1">{tr.average !== null ? `${tr.average}/20` : '—'}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {tr.passing_rate !== null ? `${tr.passing_rate}% ≥${data.rules.passing_threshold}` : '—'}
                  </div>
                </div>
              ))}
            </div>

            {/* Students & Ranking Table */}
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {data.rules.allow_class_ranking && (
                      <TableHead className="w-16 text-center">{t('pages.grades.report.rank', 'Rank')}</TableHead>
                    )}
                    <TableHead>{t('studentProfile.fields.fullName', 'Student')}</TableHead>
                    <TableHead className="text-center">{t('pages.grades.term1', 'T1')}</TableHead>
                    <TableHead className="text-center">{t('pages.grades.term2', 'T2')}</TableHead>
                    <TableHead className="text-center">{t('pages.grades.term3', 'T3')}</TableHead>
                    <TableHead className="text-center">{t('pages.grades.report.annual', 'Annual')}</TableHead>
                    <TableHead>{t('studentProfile.academics.remark', 'Remark')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.students.map((st) => (
                    <TableRow key={st.student_id}>
                      {data.rules.allow_class_ranking && (
                        <TableCell className="text-center font-bold">
                          {st.rank ? (
                            <span className="inline-flex items-center gap-1">
                              {st.rank <= 3 && <Award className="h-3.5 w-3.5 text-amber-500" />}
                              #{st.rank}
                            </span>
                          ) : (
                            '—'
                          )}
                        </TableCell>
                      )}
                      <TableCell className="font-medium">{st.student_name}</TableCell>
                      <TableCell className="text-center">{st.term_1 !== null ? st.term_1.toFixed(2) : '—'}</TableCell>
                      <TableCell className="text-center">{st.term_2 !== null ? st.term_2.toFixed(2) : '—'}</TableCell>
                      <TableCell className="text-center">{st.term_3 !== null ? st.term_3.toFixed(2) : '—'}</TableCell>
                      <TableCell className="text-center font-bold">
                        {st.annual_average !== null ? `${st.annual_average.toFixed(2)}` : '—'}
                      </TableCell>
                      <TableCell>
                        {st.remark ? (
                          <Badge variant={st.annual_average !== null && st.annual_average >= data.rules.passing_threshold ? 'default' : 'destructive'}>
                            {t(`pages.grades.remarks.${st.remark}`, st.remark)}
                          </Badge>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
