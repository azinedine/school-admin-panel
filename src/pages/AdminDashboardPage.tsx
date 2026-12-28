import { useNavigate } from '@tanstack/react-router'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import { ContentPage } from '@/components/layout/content-page'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAdminDashboard } from '@/features/admin-dashboard'
import { useAcademicYear } from '@/hooks/use-academic-year'
import { useDirection } from '@/hooks/use-direction'

export default function AdminDashboardPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const navigate = useNavigate()
  const { selected: selectedYear } = useAcademicYear()

  const { data, isLoading, isError, refetch, isFetching } = useAdminDashboard(selectedYear?.id)

  const openStudent = (studentId: string) => {
    navigate({ to: '/admin/students/$studentId' as never, params: { studentId } as never })
  }

  return (
    <ContentPage
      title={t('adminDashboard.title', 'Institutional Dashboard')}
      description={t('adminDashboard.description', 'Real-time overview of students, attendance, academic performance, and operations.')}
      rtl={isRTL}
      headerActions={
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ltr:mr-1 rtl:ml-1 ${isFetching ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{t('common.refresh', 'Refresh')}</span>
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      ) : isError || !data ? (
        <Alert variant="destructive">
          <AlertDescription>{t('adminDashboard.loadError', 'Could not load dashboard metrics.')}</AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
          {/* 5. Notifications Strip */}
          {data.notifications.length > 0 && (
            <Card className="border-amber-300/70 dark:border-amber-800/70">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Bell className="h-4 w-4 text-amber-600" />
                  {t('adminDashboard.notifications.title', 'Alerts & Pending Notifications')}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {data.notifications.map((n, idx) => (
                  <Badge
                    key={`${n.code}-${idx}`}
                    variant={n.severity === 'warning' ? 'destructive' : 'secondary'}
                    className="gap-1.5 py-1 px-2.5 text-xs"
                  >
                    <AlertTriangle className="h-3 w-3" />
                    <span>{t(`adminDashboard.notifications.codes.${n.code}`, { count: n.count, defaultValue: `${n.code} (${n.count})` })}</span>
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}

          {/* 1. General Statistics */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {t('adminDashboard.sections.general', 'General Statistics')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <KpiCard
                title={t('adminDashboard.kpi.students', 'Total Students')}
                value={data.general.total_students}
                icon={<Users className="h-4 w-4 text-muted-foreground" />}
                onClick={() => navigate({ to: '/admin/students' as never })}
              />
              <KpiCard
                title={t('adminDashboard.kpi.teachers', 'Total Teachers')}
                value={data.general.total_teachers}
                icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
                onClick={() => navigate({ to: '/admin/users' as never })}
              />
              <KpiCard
                title={t('adminDashboard.kpi.classes', 'Total Classes')}
                value={data.general.total_classes}
                icon={<BookOpen className="h-4 w-4 text-muted-foreground" />}
              />
              <Card
                className="cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => navigate({ to: '/admin/academic-years' as never })}
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {t('adminDashboard.kpi.activeYear', 'Active Year')}
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {data.general.active_academic_year ? (
                    <div className="space-y-1">
                      <div className="text-lg font-bold">{data.general.active_academic_year.name}</div>
                      <AcademicYearStatusBadge status={data.general.active_academic_year.status} />
                    </div>
                  ) : (
                    <div className="text-sm font-medium text-amber-600">
                      {t('adminDashboard.kpi.noActiveYear', 'Not configured')}
                    </div>
                  )}
                </CardContent>
              </Card>
              <KpiCard
                title={t('adminDashboard.kpi.attendanceRate', 'Attendance Rate')}
                value={data.general.attendance_rate !== null ? `${data.general.attendance_rate}%` : '—'}
                subtitle={data.general.attendance_rate === null ? t('adminDashboard.kpi.noData', 'No records yet') : undefined}
                icon={<Clock className="h-4 w-4 text-muted-foreground" />}
              />
              <KpiCard
                title={t('adminDashboard.kpi.avgPerformance', 'Avg. Performance')}
                value={data.general.average_performance !== null ? `${data.general.average_performance} / 20` : '—'}
                subtitle={data.general.average_performance === null ? t('adminDashboard.kpi.noGrades', 'No graded terms') : undefined}
                icon={<GraduationCap className="h-4 w-4 text-muted-foreground" />}
              />
            </div>
          </section>

          {/* 2. Attendance Monitoring */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {t('adminDashboard.sections.attendance', 'Attendance Monitoring')}
            </h2>
            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{t('adminDashboard.attendance.trendsTitle', 'Absence & Tardiness Trends')}</CardTitle>
                    <CardDescription>{t('adminDashboard.attendance.trendsDesc', 'Daily absences, justified absences, and late arrivals')}</CardDescription>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <Badge variant="destructive">
                      {t('adminDashboard.attendance.todayAbsences', { count: data.attendance_monitoring.today_absences, defaultValue: 'Today absences: {{count}}' })}
                    </Badge>
                    <Badge variant="secondary">
                      {t('adminDashboard.attendance.todayLate', { count: data.attendance_monitoring.today_tardiness, defaultValue: 'Today late: {{count}}' })}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="h-64">
                  {data.attendance_monitoring.trends.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.attendance.noTrends', 'No attendance records recorded yet.')} />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.attendance_monitoring.trends} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="absences" name={t('studentProfile.attendance.absence', 'Absences')} stroke="#ef4444" strokeWidth={2} />
                        <Line type="monotone" dataKey="justified" name={t('studentProfile.attendance.justified', 'Justified')} stroke="#22c55e" strokeWidth={1.5} />
                        <Line type="monotone" dataKey="tardiness" name={t('studentProfile.attendance.tardiness', 'Late')} stroke="#f59e0b" strokeWidth={1.5} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t('adminDashboard.attendance.highAbsenceTitle', 'Classes with High Absences')}</CardTitle>
                  <CardDescription>{t('adminDashboard.attendance.highAbsenceDesc', 'Ordered by absences per student')}</CardDescription>
                </CardHeader>
                <CardContent>
                  {data.attendance_monitoring.high_absence_classes.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.attendance.noClassAbsences', 'No class absences recorded.')} />
                  ) : (
                    <div className="space-y-2">
                      {data.attendance_monitoring.high_absence_classes.map((c) => (
                        <div key={c.class_id} className="flex items-center justify-between rounded-md border p-2.5 text-xs">
                          <div>
                            <div className="font-semibold">{c.class_name}</div>
                            <div className="text-muted-foreground">{c.teacher_name || '—'} · {c.students_count} {t('adminDashboard.common.students', 'students')}</div>
                          </div>
                          <div className="text-right">
                            <Badge variant="destructive">{c.absences_count} {t('studentProfile.attendance.absences', 'abs.')}</Badge>
                            <div className="text-[11px] text-muted-foreground mt-0.5">{c.absences_per_student}/st</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* 3. Academic Analytics */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {t('adminDashboard.sections.academic', 'Academic Analytics')}
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <TrendingUp className="h-4 w-4" />
                    {t('adminDashboard.academic.byClassTitle', 'Performance by Class (/20)')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  {data.academic_analytics.by_class.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.academic.noGrades', 'No graded classes yet.')} />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.academic_analytics.by_class} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="class_name" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 20]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="average" name={t('studentProfile.academics.average', 'Average')} fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t('adminDashboard.academic.trimesterTitle', 'Trimester Comparisons')}</CardTitle>
                  <CardDescription>{t('adminDashboard.academic.trimesterDesc', 'Institution-wide average and passing rate per term')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {data.academic_analytics.trimester_comparisons.map((tr) => (
                      <div key={tr.term} className="rounded-lg border p-3 text-center">
                        <div className="text-xs text-muted-foreground">{t(`pages.grades.term${tr.term}`, `Term ${tr.term}`)}</div>
                        <div className="text-xl font-bold mt-1">{tr.average !== null ? `${tr.average}/20` : '—'}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {tr.passing_rate !== null ? `${tr.passing_rate}% ≥10` : t('adminDashboard.kpi.noData', 'No data')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {data.academic_analytics.by_subject.length > 0 && (
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('studentProfile.fields.subject', 'Subject')}</TableHead>
                            <TableHead className="text-center">{t('adminDashboard.kpi.classes', 'Classes')}</TableHead>
                            <TableHead className="text-center">{t('studentProfile.academics.average', 'Average')}</TableHead>
                            <TableHead className="text-right">{t('adminDashboard.academic.passingRate', 'Pass %')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.academic_analytics.by_subject.map((sub) => (
                            <TableRow key={sub.subject}>
                              <TableCell className="font-medium">{sub.subject}</TableCell>
                              <TableCell className="text-center">{sub.classes_count}</TableCell>
                              <TableCell className="text-center font-semibold">{sub.average} / 20</TableCell>
                              <TableCell className="text-right">{sub.passing_rate}%</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Students Requiring Academic Support */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('adminDashboard.academic.supportTitle', 'Students Requiring Academic Support')}</CardTitle>
                <CardDescription>{t('adminDashboard.academic.supportDesc', 'Students with average below 10/20 or non-acquired competencies')}</CardDescription>
              </CardHeader>
              <CardContent>
                {data.academic_analytics.students_requiring_support.length === 0 ? (
                  <EmptyBox text={t('adminDashboard.academic.noSupportNeeded', 'No students currently flagged for academic support.')} />
                ) : (
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t('studentProfile.fields.fullName', 'Student')}</TableHead>
                          <TableHead>{t('studentProfile.fields.class', 'Class')}</TableHead>
                          <TableHead className="text-center">{t('studentProfile.academics.average', 'Latest Average')}</TableHead>
                          <TableHead className="text-center">{t('adminDashboard.academic.weakCompetencies', 'Non-acquired Competencies')}</TableHead>
                          <TableHead className="w-24" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.academic_analytics.students_requiring_support.map((st) => (
                          <TableRow key={st.student_id} className="cursor-pointer hover:bg-muted/50" onClick={() => openStudent(st.student_id)}>
                            <TableCell className="font-medium">{st.student_name}</TableCell>
                            <TableCell>{st.class_name || '—'}</TableCell>
                            <TableCell className="text-center">
                              {st.latest_average !== null ? (
                                <Badge variant={st.latest_average < 10 ? 'destructive' : 'secondary'}>{st.latest_average} / 20</Badge>
                              ) : (
                                '—'
                              )}
                            </TableCell>
                            <TableCell className="text-center">{st.weak_competencies_count}</TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="ghost" className="gap-1">
                                {t('studentProfile.directory.open', 'Profile')}
                                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* 4. Administrative Overview */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {t('adminDashboard.sections.administrative', 'Administrative Overview')}
            </h2>

            {/* Pending Operations */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <PendingCard
                label={t('adminDashboard.pending.reviewAlerts', 'Unresolved Review Alerts')}
                count={data.administrative_overview.pending_operations.unresolved_review_alerts}
              />
              <PendingCard
                label={t('adminDashboard.pending.draftReports', 'Draft Disciplinary Reports')}
                count={data.administrative_overview.pending_operations.draft_reports}
              />
              <PendingCard
                label={t('adminDashboard.pending.unjustifiedAbsences', 'Unjustified Absences')}
                count={data.administrative_overview.pending_operations.unjustified_absences}
              />
              <PendingCard
                label={t('adminDashboard.pending.draftYears', 'Draft Academic Years')}
                count={data.administrative_overview.pending_operations.draft_academic_years}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Recent Enrollments */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ClipboardList className="h-4 w-4" />
                    {t('adminDashboard.admin.recentEnrollments', 'Recent Enrollments')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.administrative_overview.recent_enrollments.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.admin.noEnrollments', 'No enrollments yet.')} />
                  ) : (
                    <div className="space-y-2">
                      {data.administrative_overview.recent_enrollments.map((e) => (
                        <div
                          key={e.id}
                          className="flex items-center justify-between rounded-md border p-2.5 text-xs cursor-pointer hover:bg-muted/50"
                          onClick={() => openStudent(e.id)}
                        >
                          <div>
                            <div className="font-medium">{e.name}</div>
                            <div className="text-muted-foreground">{e.class_name || '—'} · {e.academic_year || ''}</div>
                          </div>
                          <span className="text-muted-foreground">{e.enrolled_at?.slice(0, 10) || '—'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Teacher Assignments */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <UserCheck className="h-4 w-4" />
                    {t('adminDashboard.admin.teacherAssignments', 'Teacher Assignments')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.administrative_overview.teacher_assignments.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.admin.noTeachers', 'No teachers in this institution.')} />
                  ) : (
                    <div className="space-y-2">
                      {data.administrative_overview.teacher_assignments.map((tc) => (
                        <div key={tc.id} className="flex items-center justify-between rounded-md border p-2.5 text-xs">
                          <div>
                            <div className="font-medium">{tc.name}</div>
                            <div className="text-muted-foreground">
                              {tc.subjects.length > 0 ? tc.subjects.join(', ') : t('adminDashboard.admin.noSubjects', 'No subject')}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline">{tc.classes_count} {t('adminDashboard.common.classes', 'classes')}</Badge>
                            <div className="text-[11px] text-muted-foreground mt-0.5">{tc.students_count} {t('adminDashboard.common.students', 'students')}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="h-4 w-4" />
                    {t('adminDashboard.admin.recentActivity', 'Recent Activity Logs')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.administrative_overview.recent_activity.length === 0 ? (
                    <EmptyBox text={t('adminDashboard.admin.noActivity', 'No recent activity recorded.')} />
                  ) : (
                    <div className="space-y-2">
                      {data.administrative_overview.recent_activity.map((act, idx) => (
                        <div key={`${act.type}-${idx}`} className="flex items-center justify-between rounded-md border p-2.5 text-xs">
                          <div>
                            <div className="font-medium">{t(`adminDashboard.activity.${act.type}`, act.type)}: {act.title}</div>
                            {act.actor && <div className="text-muted-foreground">{act.actor}</div>}
                          </div>
                          <span className="text-muted-foreground">{act.date?.slice(0, 10) || '—'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      )}
    </ContentPage>
  )
}

function KpiCard({
  title,
  value,
  subtitle,
  icon,
  onClick,
}: {
  title: string
  value: number | string
  subtitle?: string
  icon: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Card className={onClick ? 'cursor-pointer hover:border-primary/50 transition-colors' : ''} onClick={onClick}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}

function PendingCard({ label, count }: { label: string; count: number }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <span className="text-sm text-muted-foreground">{label}</span>
        {count > 0 ? (
          <Badge variant="destructive" className="text-sm">{count}</Badge>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-4 w-4" /> 0
          </span>
        )}
      </CardContent>
    </Card>
  )
}

function EmptyBox({ text }: { text: string }) {
  return (
    <div className="flex h-full min-h-24 items-center justify-center rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
      {text}
    </div>
  )
}
