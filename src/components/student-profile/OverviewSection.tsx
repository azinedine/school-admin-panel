import { AlertTriangle, Award, Building2, Calendar, CheckCircle2, Clock, FileWarning, GraduationCap, ThumbsDown, ThumbsUp, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import type { StudentProfileOverview } from '@/features/student-profile'

interface Props {
  data: StudentProfileOverview
  onNavigateTab: (tab: string) => void
}

export function OverviewSection({ data, onNavigateTab }: Props) {
  const { t } = useTranslation()
  const { student, enrollment, performance, attendance, behavior } = data

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => onNavigateTab('academics')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('studentProfile.overview.latestAverage', 'Latest Term Average')}
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {performance && performance.average !== null ? (
              <>
                <div className="text-2xl font-bold">{performance.average.toFixed(2)} / 20</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('pages.grades.term' + performance.term, `Term ${performance.term}`)} · {performance.academic_year}
                  {performance.remark ? ` · ${t(`pages.grades.remarks.${performance.remark}`, performance.remark)}` : ''}
                </p>
              </>
            ) : (
              <>
                <div className="text-lg font-medium text-muted-foreground">
                  {t('studentProfile.overview.noGradesYet', 'No graded terms')}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('studentProfile.overview.noGradesHint', 'Averages appear once marks are entered')}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => onNavigateTab('attendance')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('studentProfile.overview.attendance', 'Attendance (Current Year)')}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {attendance.absences} <span className="text-sm font-normal text-muted-foreground">{t('studentProfile.attendance.absences', 'absences')}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {attendance.justified_absences} {t('studentProfile.attendance.justified', 'justified')} · {attendance.unjustified_absences} {t('studentProfile.attendance.unjustified', 'unjustified')} · {attendance.tardiness} {t('studentProfile.attendance.late', 'late')}
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => onNavigateTab('behavior')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('studentProfile.overview.observations', 'Observations')}
            </CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 text-xl font-bold">
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                <ThumbsUp className="h-4 w-4" />
                {behavior.positive_notes}
              </span>
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <ThumbsDown className="h-4 w-4" />
                {behavior.negative_notes}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('studentProfile.overview.acrossYears', 'Recorded across all enrollments')}
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => onNavigateTab('behavior')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('studentProfile.overview.disciplinary', 'Disciplinary & Alerts')}
            </CardTitle>
            <FileWarning className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {behavior.reports} <span className="text-sm font-normal text-muted-foreground">{t('studentProfile.behavior.reportsLabel', 'reports')}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              {behavior.open_alerts > 0 ? (
                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t('studentProfile.overview.openAlerts', { count: behavior.open_alerts, defaultValue: '{{count}} open review alert(s)' })}
                </span>
              ) : (
                <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('studentProfile.overview.noOpenAlerts', 'No open alerts')}
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4" />
              {t('studentProfile.overview.identityTitle', 'Student Identity')}
            </CardTitle>
            <CardDescription>{t('studentProfile.overview.identityDesc', 'Personal and registration details')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <InfoRow label={t('studentProfile.fields.fullName', 'Full name')} value={`${student.last_name} ${student.first_name}`} />
            <InfoRow label={t('studentProfile.fields.studentNumber', 'Student number')} value={student.student_number || '—'} />
            <InfoRow
              label={t('studentProfile.fields.dateOfBirth', 'Date of birth')}
              value={
                student.date_of_birth
                  ? `${student.date_of_birth}${student.age !== null ? ` (${student.age} ${t('studentProfile.fields.yearsOld', 'yrs')})` : ''}`
                  : '—'
              }
            />
            <InfoRow
              label={t('studentProfile.fields.specialCase', 'Special case')}
              value={student.special_case ? <Badge variant="outline">{student.special_case}</Badge> : '—'}
            />
            <InfoRow label={t('studentProfile.fields.firstEnrolled', 'First enrolled')} value={data.first_enrolled_on || '—'} />
            <InfoRow label={t('studentProfile.fields.enrollmentsCount', 'Academic years on file')} value={String(data.enrollments_count)} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" />
              {t('studentProfile.overview.enrollmentTitle', 'Current Enrollment')}
            </CardTitle>
            <CardDescription>{t('studentProfile.overview.enrollmentDesc', 'Latest class, teacher, and institution')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <InfoRow label={t('studentProfile.fields.institution', 'Institution')} value={enrollment.institution?.name || '—'} />
            <InfoRow
              label={t('studentProfile.fields.academicYear', 'Academic year')}
              value={
                <span className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{enrollment.academic_year.name}</span>
                  {enrollment.academic_year.status && <AcademicYearStatusBadge status={enrollment.academic_year.status} />}
                </span>
              }
            />
            <InfoRow
              label={t('studentProfile.fields.class', 'Class')}
              value={`${enrollment.class.name}${enrollment.class.grade_level ? ` (${enrollment.class.grade_level})` : ''}`}
            />
            <InfoRow label={t('studentProfile.fields.subject', 'Subject')} value={enrollment.class.subject || '—'} />
            <InfoRow label={t('studentProfile.fields.teacher', 'Teacher')} value={enrollment.teacher.name || '—'} />
            <InfoRow label={t('studentProfile.fields.enrolledOn', 'Enrolled on')} value={enrollment.enrolled_on || '—'} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}
