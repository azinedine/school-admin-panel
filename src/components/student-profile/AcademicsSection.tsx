import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BookOpen, Info, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import type { StudentProfileAcademics } from '@/features/student-profile'

export function AcademicsSection({ data }: { data: StudentProfileAcademics }) {
  const { t } = useTranslation()

  const termChartData = useMemo(() => {
    const rows: { label: string; average: number; continuous: number; exam: number; assignment: number }[] = []
    for (const enr of data.enrollments) {
      for (const term of enr.terms) {
        if (term.has_results && term.average !== null) {
          rows.push({
            label: `${enr.academic_year.name} · T${term.term}`,
            average: term.average,
            continuous: term.continuous_assessment ?? 0,
            exam: term.exam,
            assignment: term.assignment,
          })
        }
      }
    }
    return rows
  }, [data.enrollments])

  const yearChartData = useMemo(
    () =>
      data.enrollments
        .filter((e) => e.year_average !== null)
        .map((e) => ({
          year: `${e.academic_year.name} (${e.class.name})`,
          average: e.year_average as number,
        })),
    [data.enrollments]
  )

  return (
    <div className="space-y-4">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          {t(
            'studentProfile.academics.ruleNote',
            'Only terms with entered assignment or exam marks are included in averages. Attendance counts from the same term are factored into continuous assessment.'
          )}
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              {t('studentProfile.academics.progressChartTitle', 'Trimester Progress')}
            </CardTitle>
            <CardDescription>{t('studentProfile.academics.progressChartDesc', 'Term average vs. exam and continuous assessment (/20)')}</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {termChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t('studentProfile.academics.noChartData', 'No graded terms recorded yet.')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={termChartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 20]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="average" name={t('studentProfile.academics.average', 'Average')} stroke="#2563eb" strokeWidth={2} />
                  <Line type="monotone" dataKey="exam" name={t('pages.grades.table.exam', 'Exam')} stroke="#16a34a" strokeWidth={1.5} />
                  <Line type="monotone" dataKey="continuous" name={t('studentProfile.academics.continuous', 'Continuous')} stroke="#f59e0b" strokeWidth={1.5} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4" />
              {t('studentProfile.academics.yearComparisonTitle', 'Comparison Across Academic Years')}
            </CardTitle>
            <CardDescription>{t('studentProfile.academics.yearComparisonDesc', 'Annual average per enrollment (/20)')}</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {yearChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t('studentProfile.academics.noChartData', 'No graded terms recorded yet.')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearChartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 20]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="average" name={t('studentProfile.academics.yearAverage', 'Year average')} fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {data.enrollments.slice().reverse().map((enr) => (
        <Card key={enr.enrollment_id}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <span>{enr.academic_year.name}</span>
                {enr.academic_year.status && <AcademicYearStatusBadge status={enr.academic_year.status} />}
                {enr.is_current && <Badge variant="outline">{t('studentProfile.academics.currentEnrollment', 'Current')}</Badge>}
              </CardTitle>
              <CardDescription>
                {enr.class.name}
                {enr.class.grade_level ? ` · ${enr.class.grade_level}` : ''}
                {enr.class.subject ? ` · ${enr.class.subject}` : ''}
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">{t('studentProfile.academics.yearAverage', 'Year average')}</div>
              <div className="text-lg font-bold">
                {enr.year_average !== null ? `${enr.year_average.toFixed(2)} / 20` : '—'}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {enr.terms.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('studentProfile.academics.noTerms', 'No grade rows recorded for this year.')}</p>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('studentProfile.academics.term', 'Term')}</TableHead>
                      <TableHead className="text-center">{t('pages.grades.table.behavior', 'Behavior')}</TableHead>
                      <TableHead className="text-center">{t('pages.grades.table.applications', 'Applications')}</TableHead>
                      <TableHead className="text-center">{t('pages.grades.table.notebook', 'Notebook')}</TableHead>
                      <TableHead className="text-center">{t('studentProfile.academics.continuous', 'Continuous (/20)')}</TableHead>
                      <TableHead className="text-center">{t('pages.grades.table.assignment', 'Assignment (/20)')}</TableHead>
                      <TableHead className="text-center">{t('pages.grades.table.exam', 'Exam (/20)')}</TableHead>
                      <TableHead className="text-center">{t('studentProfile.academics.average', 'Average')}</TableHead>
                      <TableHead>{t('studentProfile.academics.remark', 'Remark')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {enr.terms.map((term) => (
                      <TableRow key={term.term} className={!term.has_results ? 'opacity-60' : ''}>
                        <TableCell className="font-medium">{t(`pages.grades.term${term.term}`, `Term ${term.term}`)}</TableCell>
                        <TableCell className="text-center">{term.behavior}</TableCell>
                        <TableCell className="text-center">{term.applications}</TableCell>
                        <TableCell className="text-center">{term.notebook}</TableCell>
                        <TableCell className="text-center">
                          {term.has_results && term.continuous_assessment !== null ? term.continuous_assessment.toFixed(2) : '—'}
                        </TableCell>
                        <TableCell className="text-center">{term.has_results ? term.assignment : '—'}</TableCell>
                        <TableCell className="text-center">{term.has_results ? term.exam : '—'}</TableCell>
                        <TableCell className="text-center font-bold">
                          {term.has_results && term.average !== null ? `${term.average.toFixed(2)} / 20` : '—'}
                        </TableCell>
                        <TableCell>
                          {term.remark ? (
                            <Badge variant={term.average !== null && term.average >= 10 ? 'default' : 'destructive'}>
                              {t(`pages.grades.remarks.${term.remark}`, term.remark)}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">{t('studentProfile.academics.pending', 'Not graded')}</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
