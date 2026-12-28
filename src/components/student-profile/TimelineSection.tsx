import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowLeftRight, Award, Clock, FileText, FileWarning, GraduationCap, ThumbsDown, ThumbsUp, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { StudentProfileTimeline, TimelineEvent } from '@/features/student-profile'

export function TimelineSection({ data }: { data: StudentProfileTimeline }) {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<'all' | 'academic' | 'attendance' | 'behavior' | 'documents'>('all')

  const filtered = useMemo(() => {
    if (filter === 'all') return data.events
    return data.events.filter((e) => {
      if (filter === 'academic') return ['enrolled', 'promoted', 'repeated', 'graduated', 'left', 'transferred'].includes(e.type)
      if (filter === 'attendance') return ['absence', 'tardiness'].includes(e.type)
      if (filter === 'behavior') return ['report', 'note_positive', 'note_negative', 'note_administrative', 'review_issue'].includes(e.type)
      if (filter === 'documents') return e.type === 'document'
      return true
    })
  }, [data.events, filter])

  const describeEvent = (e: TimelineEvent): { title: string; detail?: string; icon: React.ReactNode } => {
    const d = e.data
    switch (e.type) {
      case 'enrolled':
        return {
          title: t('studentProfile.timeline.enrolled', { class: d.class, defaultValue: 'Enrolled in {{class}}' }),
          detail: d.carried_over ? t('studentProfile.timeline.carriedOver', 'Carried over from previous academic year') : undefined,
          icon: <UserPlus className="h-4 w-4 text-primary" />,
        }
      case 'promoted':
        return { title: t('studentProfile.outcomes.promoted', 'Promoted to next level'), icon: <GraduationCap className="h-4 w-4 text-green-600" /> }
      case 'repeated':
        return { title: t('studentProfile.outcomes.repeated', 'Repeated level'), icon: <GraduationCap className="h-4 w-4 text-amber-600" /> }
      case 'graduated':
        return { title: t('studentProfile.outcomes.graduated', 'Graduated'), icon: <Award className="h-4 w-4 text-green-600" /> }
      case 'left':
        return { title: t('studentProfile.outcomes.left', 'Left institution'), icon: <UserPlus className="h-4 w-4 text-muted-foreground" /> }
      case 'transferred':
        return {
          title: t('studentProfile.timeline.transferred', {
            from: d.from_class ?? '—',
            to: d.to_class ?? '—',
            defaultValue: 'Transferred from {{from}} to {{to}}',
          }),
          icon: <ArrowLeftRight className="h-4 w-4 text-blue-600" />,
        }
      case 'report':
        return {
          title: t('studentProfile.timeline.report', { num: d.report_number, defaultValue: 'Disciplinary report #{{num}}' }),
          detail: Array.isArray(d.sanctions) && d.sanctions.length > 0 ? d.sanctions.join(', ') : undefined,
          icon: <FileWarning className="h-4 w-4 text-destructive" />,
        }
      case 'note_positive':
        return { title: t('studentProfile.behavior.catPositive', 'Positive observation'), detail: String(d.content ?? ''), icon: <ThumbsUp className="h-4 w-4 text-green-600" /> }
      case 'note_negative':
        return { title: t('studentProfile.behavior.catNegative', 'Negative observation'), detail: String(d.content ?? ''), icon: <ThumbsDown className="h-4 w-4 text-amber-600" /> }
      case 'note_administrative':
        return { title: t('studentProfile.behavior.catAdmin', 'Administrative note'), detail: String(d.content ?? ''), icon: <FileText className="h-4 w-4 text-primary" /> }
      case 'document':
        return { title: t('studentProfile.timeline.document', { title: d.title, defaultValue: 'Document uploaded: {{title}}' }), icon: <FileText className="h-4 w-4 text-muted-foreground" /> }
      case 'absence':
        return {
          title: t('studentProfile.attendance.absence', 'Absence'),
          detail: d.justified ? t('studentProfile.attendance.justified', 'Justified') : t('studentProfile.attendance.unjustified', 'Unjustified'),
          icon: <Clock className="h-4 w-4 text-red-600" />,
        }
      case 'tardiness':
        return { title: t('studentProfile.attendance.tardiness', 'Late arrival'), icon: <Clock className="h-4 w-4 text-amber-600" /> }
      case 'review_issue':
        return {
          title: t('studentProfile.timeline.reviewIssue', { type: d.observation_type, defaultValue: 'Weekly review alert: {{type}}' }),
          detail: d.notes ? String(d.notes) : undefined,
          icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
        }
      default:
        return { title: e.type, icon: <FileText className="h-4 w-4" /> }
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base">{t('studentProfile.timeline.title', 'Chronological Timeline')}</CardTitle>
          <CardDescription>{t('studentProfile.timeline.description', 'Key academic, attendance, behavioral, and administrative events')}</CardDescription>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-40 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all', 'All events')}</SelectItem>
            <SelectItem value="academic">{t('studentProfile.tabs.academics', 'Academic')}</SelectItem>
            <SelectItem value="attendance">{t('studentProfile.tabs.attendance', 'Attendance')}</SelectItem>
            <SelectItem value="behavior">{t('studentProfile.tabs.behavior', 'Behavior')}</SelectItem>
            <SelectItem value="documents">{t('studentProfile.tabs.documents', 'Documents')}</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('studentProfile.timeline.empty', 'No events recorded yet.')}</p>
        ) : (
          <div className="relative space-y-4 ltr:border-l rtl:border-r ltr:pl-6 rtl:pr-6 ltr:ml-2 rtl:mr-2">
            {filtered.map((ev) => {
              const info = describeEvent(ev)
              return (
                <div key={ev.ref} className="relative">
                  <span className="absolute ltr:-left-[33px] rtl:-right-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-background">
                    {info.icon}
                  </span>
                  <div className="rounded-md border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-sm">{info.title}</span>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-[10px]">{ev.academic_year}</Badge>
                        <span>{ev.date?.slice(0, 10)}</span>
                      </div>
                    </div>
                    {info.detail && <p className="text-xs text-muted-foreground mt-1">{info.detail}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
