import { Bell, FileWarning, Megaphone, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ContentPage } from '@/components/layout/content-page'
import { ParentChildSelector } from '@/components/parent/ParentChildSelector'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useParentAnnouncements, useParentChildBehavior } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'

export default function ParentAnnouncementsPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { selected } = useParentChild()
  const announcementsQuery = useParentAnnouncements()
  const behaviorQuery = useParentChildBehavior(selected?.id)

  return (
    <ContentPage
      title={t('nav.announcements', 'Announcements & Behavior')}
      description={t('parentPortal.announcements.description', 'School announcements, positive feedback, and disciplinary notifications.')}
      rtl={isRTL}
      headerActions={<ParentChildSelector />}
    >
      <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Institution Announcements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Megaphone className="h-4 w-4 text-primary" />
              {t('parentPortal.announcements.schoolTitle', 'Institution Announcements')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {announcementsQuery.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (announcementsQuery.data ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('parentPortal.announcements.empty', 'No announcements published yet.')}</p>
            ) : (
              <div className="space-y-3">
                {(announcementsQuery.data ?? []).map((a) => (
                  <div key={a.id} className="rounded-md border p-3 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-sm">{a.title}</span>
                      <span className="text-xs text-muted-foreground">{a.published_at.slice(0, 10)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-line">{a.body}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Child Behavior & Disciplinary Notifications */}
        {selected && (
          behaviorQuery.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : behaviorQuery.data ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ThumbsUp className="h-4 w-4 text-green-600" />
                    {t('parentPortal.behavior.positiveFeedback', 'Positive Feedback')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {behaviorQuery.data.positive_notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('studentProfile.behavior.noPositive', 'No positive observations yet.')}</p>
                  ) : (
                    <div className="space-y-2">
                      {behaviorQuery.data.positive_notes.map((n) => (
                        <div key={n.id} className="rounded-md border p-2.5 text-sm">
                          <p>{n.content}</p>
                          <p className="text-xs text-muted-foreground mt-1">{n.noted_on} {n.author ? `· ${n.author}` : ''}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Bell className="h-4 w-4 text-amber-600" />
                    {t('parentPortal.behavior.observationsAndAlerts', 'Observations & Disciplinary Notifications')}
                  </CardTitle>
                  <CardDescription>{selected.last_name} {selected.first_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {behaviorQuery.data.negative_notes.map((n) => (
                    <div key={n.id} className="rounded-md border p-2.5 text-sm flex items-start gap-2">
                      <ThumbsDown className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <p>{n.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">{n.noted_on}</p>
                      </div>
                    </div>
                  ))}
                  {behaviorQuery.data.disciplinary_reports.map((rep) => (
                    <div key={rep.id} className="rounded-md border border-destructive/40 p-2.5 text-sm space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium flex items-center gap-1.5 text-destructive">
                          <FileWarning className="h-4 w-4" /> #{rep.report_number}
                        </span>
                        <span className="text-xs text-muted-foreground">{rep.report_date}</span>
                      </div>
                      <p>{rep.incident_description}</p>
                      {rep.sanctions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {rep.sanctions.map((s) => <Badge key={s} variant="destructive" className="text-xs">{s}</Badge>)}
                        </div>
                      )}
                    </div>
                  ))}
                  {behaviorQuery.data.negative_notes.length === 0 && behaviorQuery.data.disciplinary_reports.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t('parentPortal.behavior.noAlerts', 'No disciplinary notifications or negative observations.')}</p>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : null
        )}
      </div>
    </ContentPage>
  )
}
