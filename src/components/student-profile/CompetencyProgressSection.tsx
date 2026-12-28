import { AlertTriangle, Award, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CompetencyLevelBadge } from '@/components/competencies/CompetencyLevelBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { StudentCompetencyProgress } from '@/features/competencies'
import { useDirection } from '@/hooks/use-direction'

export function CompetencyProgressSection({ data }: { data: StudentCompetencyProgress }) {
  const { t } = useTranslation()
  const { isRTL } = useDirection()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end print:hidden">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
          {t('competencies.student.printReport', 'Print Competency Report')}
        </Button>
      </div>

      {/* Summary Counts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard label={t('competencies.student.totalEvaluated', 'Evaluated')} value={data.summary.total_evaluated} />
        <SummaryCard label={t('competencies.levels.non_acquired', 'Non Acquired')} value={data.summary.non_acquired} tone="red" />
        <SummaryCard label={t('competencies.levels.in_progress', 'In Progress')} value={data.summary.in_progress} tone="amber" />
        <SummaryCard label={t('competencies.levels.acquired', 'Acquired')} value={data.summary.acquired} tone="blue" />
        <SummaryCard label={t('competencies.levels.mastered', 'Mastered')} value={data.summary.mastered} tone="green" />
      </div>

      {/* Identified Learning Difficulties */}
      {data.difficulties.length > 0 && (
        <Card className="border-amber-300 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              {t('competencies.student.difficultiesTitle', 'Identified Learning Difficulties')}
            </CardTitle>
            <CardDescription>{t('competencies.student.difficultiesDesc', 'Competencies currently at Non Acquired or In Progress level')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.difficulties.map((d) => (
              <div key={d.competency.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2.5 text-sm">
                <div>
                  <span className="font-medium">{isRTL && d.competency.title_ar ? d.competency.title_ar : d.competency.title}</span>
                  <span className="text-xs text-muted-foreground ltr:ml-2 rtl:mr-2">
                    ({isRTL && d.competency.subject_ar ? d.competency.subject_ar : d.competency.subject})
                  </span>
                </div>
                <CompetencyLevelBadge level={d.latest_level} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Progression Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4" />
            {t('competencies.student.progressTitle', 'Competency Acquisition Over Time')}
          </CardTitle>
          <CardDescription>{t('competencies.student.progressDesc', 'Comparison across trimesters and academic years')}</CardDescription>
        </CardHeader>
        <CardContent>
          {data.competencies.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('competencies.student.empty', 'No competency evaluations recorded for this student yet.')}</p>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('studentProfile.fields.subject', 'Subject')}</TableHead>
                    <TableHead>{t('competencies.framework.competency', 'Competency')}</TableHead>
                    <TableHead>{t('competencies.student.timeline', 'Progression')}</TableHead>
                    <TableHead className="text-right">{t('competencies.student.currentLevel', 'Current Level')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.competencies.map((item) => (
                    <TableRow key={item.competency.id}>
                      <TableCell>
                        <Badge variant="outline">
                          {isRTL && item.competency.subject_ar ? item.competency.subject_ar : item.competency.subject}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.competency.code ? <span className="text-xs text-muted-foreground ltr:mr-1 rtl:ml-1">{item.competency.code}</span> : null}
                        {isRTL && item.competency.title_ar ? item.competency.title_ar : item.competency.title}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.history.map((h, i) => (
                            <span key={h.evaluation_id} className="inline-flex items-center gap-1 text-xs">
                              {i > 0 && <span className="text-muted-foreground">→</span>}
                              <span className="text-muted-foreground">{h.academic_year} T{h.term}:</span>
                              <CompetencyLevelBadge level={h.level} />
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <CompetencyLevelBadge level={item.latest_level} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone?: 'red' | 'amber' | 'blue' | 'green' }) {
  const color =
    tone === 'red'
      ? 'text-red-600'
      : tone === 'amber'
        ? 'text-amber-600'
        : tone === 'blue'
          ? 'text-blue-600'
          : tone === 'green'
            ? 'text-green-600'
            : ''
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
      </CardContent>
    </Card>
  )
}
