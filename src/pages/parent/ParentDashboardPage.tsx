import { useNavigate } from '@tanstack/react-router'
import { AlertTriangle, Bell, BookOpen, CheckCircle2, Clock, FileWarning, GraduationCap, MessageSquare, ThumbsUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ContentPage } from '@/components/layout/content-page'
import { ParentChildSelector } from '@/components/parent/ParentChildSelector'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useParentChildOverview, useParentNotifications } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'

export default function ParentDashboardPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const navigate = useNavigate()
  const { selected, isLoading: loadingChildren } = useParentChild()
  const overviewQuery = useParentChildOverview(selected?.id)
  const notificationsQuery = useParentNotifications()

  const notifications = notificationsQuery.data ?? []

  return (
    <ContentPage
      title={t('parentPortal.dashboard.title', 'Parent Dashboard')}
      description={t('parentPortal.dashboard.description', "Monitor your child's academic progress, attendance, and school updates.")}
      rtl={isRTL}
      headerActions={<ParentChildSelector />}
    >
      {loadingChildren ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : !selected ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          {t('parentPortal.noChildrenLinked', 'No children are linked to your account yet. Please contact your school administration.')}
        </div>
      ) : (
        <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
          {/* Notifications Strip */}
          {notifications.length > 0 && (
            <Card className="border-amber-300/70 dark:border-amber-800/70">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Bell className="h-4 w-4 text-amber-600" />
                  {t('parentPortal.notifications.title', 'School Alerts')}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {notifications.map((n, i) => (
                  <Badge key={i} variant={n.severity === 'warning' ? 'destructive' : 'secondary'} className="gap-1.5 py-1">
                    <AlertTriangle className="h-3 w-3" />
                    {t(`parentPortal.notifications.codes.${n.code}`, { count: n.count, defaultValue: `${n.code} (${n.count})` })}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Selected Child Summary Card */}
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">
                {selected.last_name} {selected.first_name}
              </CardTitle>
              <CardDescription>
                {selected.institution?.name || '—'} · {selected.class.name} · {selected.academic_year.name}
                {selected.teacher ? ` · ${selected.teacher.name}` : ''}
              </CardDescription>
            </CardHeader>
          </Card>

          {overviewQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : overviewQuery.data ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate({ to: '/parent/grades' as never })}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {t('studentProfile.overview.latestAverage', 'Latest Term Average')}
                  </CardTitle>
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {overviewQuery.data.performance?.average != null ? (
                    <>
                      <div className="text-2xl font-bold">{overviewQuery.data.performance.average.toFixed(2)} / 20</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t(`pages.grades.term${overviewQuery.data.performance.term}`, `Term ${overviewQuery.data.performance.term}`)}
                      </p>
                    </>
                  ) : (
                    <div className="text-sm text-muted-foreground">{t('studentProfile.overview.noGradesYet', 'No graded terms')}</div>
                  )}
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate({ to: '/parent/attendance' as never })}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {t('studentProfile.tabs.attendance', 'Attendance')}
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overviewQuery.data.attendance.absences}{' '}
                    <span className="text-xs font-normal text-muted-foreground">{t('studentProfile.attendance.absences', 'absences')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {overviewQuery.data.attendance.unjustified_absences} {t('studentProfile.attendance.unjustified', 'unjustified')} ·{' '}
                    {overviewQuery.data.attendance.tardiness} {t('studentProfile.attendance.late', 'late')}
                  </p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate({ to: '/parent/announcements' as never })}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {t('parentPortal.behavior.positiveFeedback', 'Positive Feedback')}
                  </CardTitle>
                  <ThumbsUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{overviewQuery.data.behavior.positive_notes}</div>
                  <p className="text-xs text-muted-foreground mt-1">{t('studentProfile.overview.acrossYears', 'Across enrollments')}</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate({ to: '/parent/announcements' as never })}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {t('studentProfile.overview.disciplinary', 'Disciplinary & Alerts')}
                  </CardTitle>
                  <FileWarning className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overviewQuery.data.behavior.disciplinary_reports}</div>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    {overviewQuery.data.behavior.open_alerts > 0 ? (
                      <span className="text-amber-600">{t('studentProfile.overview.openAlerts', { count: overviewQuery.data.behavior.open_alerts })}</span>
                    ) : (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {t('studentProfile.overview.noOpenAlerts', 'No open alerts')}
                      </span>
                    )}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : null}

          {/* Quick Links for Mobile Navigation */}
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => navigate({ to: '/parent/children' as never })}>
              <CardContent className="flex items-center gap-3 p-4">
                <BookOpen className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">{t('parentPortal.children.reportsCard', 'Reports & History')}</div>
                  <div className="text-xs text-muted-foreground">{t('parentPortal.children.reportsDesc', 'Downloadable reports & school history')}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => navigate({ to: '/parent/announcements' as never })}>
              <CardContent className="flex items-center gap-3 p-4">
                <Bell className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">{t('nav.announcements', 'Announcements')}</div>
                  <div className="text-xs text-muted-foreground">{t('parentPortal.announcements.shortDesc', 'School notices & behavior updates')}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => navigate({ to: '/parent/messages' as never })}>
              <CardContent className="flex items-center gap-3 p-4">
                <MessageSquare className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">{t('nav.messages', 'Messages')}</div>
                  <div className="text-xs text-muted-foreground">{t('parentPortal.messages.shortDesc', 'Contact school administration')}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </ContentPage>
  )
}
