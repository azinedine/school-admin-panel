import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, BarChart3, Printer, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CompetencyLevelBadge } from './CompetencyLevelBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useClassCompetencyAnalytics } from '@/features/competencies'
import { useDirection } from '@/hooks/use-direction'

export function ClassAnalyticsTab({ classId, term }: { classId: string; term: number }) {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { data, isLoading } = useClassCompetencyAnalytics(classId, term)

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!data) return null

  const chartData = data.competencies.map((c) => ({
    name: c.code || (isRTL && c.title_ar ? c.title_ar : c.title).slice(0, 18),
    rate: c.acquisition_rate,
  }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end print:hidden">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
          {t('competencies.analytics.printReport', 'Print Class Report')}
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title={t('competencies.analytics.evaluatedCount', 'Competencies Evaluated')} value={data.summary.competencies_evaluated} />
        <StatCard
          title={t('competencies.analytics.avgAcquisition', 'Avg. Acquisition Rate')}
          value={data.summary.average_acquisition_rate !== null ? `${data.summary.average_acquisition_rate}%` : '—'}
        />
        <StatCard
          title={t('competencies.analytics.lowAcquisition', 'Low Acquisition (<50%)')}
          value={data.summary.low_acquisition_count}
          tone={data.summary.low_acquisition_count > 0 ? 'red' : 'green'}
        />
        <StatCard
          title={t('competencies.analytics.studentsNeedingRemediation', 'Students Needing Remediation')}
          value={data.summary.students_needing_remediation}
          tone={data.summary.students_needing_remediation > 0 ? 'amber' : 'green'}
        />
      </div>

      {/* Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4" />
            {t('competencies.analytics.chartTitle', 'Competency Acquisition Percentages')}
          </CardTitle>
          <CardDescription>{t('competencies.analytics.chartDesc', 'Percentage of students at Acquired or Mastered level')}</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {t('competencies.analytics.empty', 'No evaluations recorded for this term yet.')}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="rate" name="%" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Breakdown Table */}
      {data.competencies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('competencies.analytics.breakdownTitle', 'Competency Acquisition Breakdown')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('competencies.framework.competency', 'Competency')}</TableHead>
                    <TableHead className="text-center">{t('competencies.levels.non_acquired', 'Non Acquired')}</TableHead>
                    <TableHead className="text-center">{t('competencies.levels.in_progress', 'In Progress')}</TableHead>
                    <TableHead className="text-center">{t('competencies.levels.acquired', 'Acquired')}</TableHead>
                    <TableHead className="text-center">{t('competencies.levels.mastered', 'Mastered')}</TableHead>
                    <TableHead className="text-right">{t('competencies.analytics.rate', 'Rate')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.competencies.map((c) => (
                    <TableRow key={c.competency_id}>
                      <TableCell className="font-medium">
                        {c.code ? <Badge variant="outline" className="ltr:mr-2 rtl:ml-2">{c.code}</Badge> : null}
                        {isRTL && c.title_ar ? c.title_ar : c.title}
                      </TableCell>
                      <TableCell className="text-center text-red-600 font-medium">{c.distribution.non_acquired}</TableCell>
                      <TableCell className="text-center text-amber-600 font-medium">{c.distribution.in_progress}</TableCell>
                      <TableCell className="text-center text-blue-600 font-medium">{c.distribution.acquired}</TableCell>
                      <TableCell className="text-center text-green-600 font-medium">{c.distribution.mastered}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={c.is_low_acquisition ? 'destructive' : 'default'}>{c.acquisition_rate}%</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Students Requiring Remediation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-amber-600" />
            {t('competencies.analytics.remediationListTitle', 'Students Requiring Remediation')}
          </CardTitle>
          <CardDescription>{t('competencies.analytics.remediationListDesc', 'Students with competencies at Non Acquired or In Progress')}</CardDescription>
        </CardHeader>
        <CardContent>
          {data.students_requiring_remediation.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('competencies.analytics.noRemediationNeeded', 'No students currently require remediation for this term.')}</p>
          ) : (
            <div className="space-y-2">
              {data.students_requiring_remediation.map((st) => (
                <div key={st.student_id} className="rounded-md border p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">
                      {st.last_name} {st.first_name} {st.student_number ? <span className="text-muted-foreground">· #{st.student_number}</span> : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {st.weak_competencies.map((wc, idx) => (
                      <span key={`${wc.competency_id}-${idx}`} className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs">
                        <AlertTriangle className="h-3 w-3 text-amber-500" />
                        <span>{isRTL && wc.title_ar ? wc.title_ar : wc.title}</span>
                        <CompetencyLevelBadge level={wc.level} />
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ title, value, tone }: { title: string; value: number | string; tone?: 'red' | 'amber' | 'green' }) {
  const color =
    tone === 'red' ? 'text-red-600' : tone === 'amber' ? 'text-amber-600' : tone === 'green' ? 'text-green-600' : ''
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
      </CardContent>
    </Card>
  )
}
