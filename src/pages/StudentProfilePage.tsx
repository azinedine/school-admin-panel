import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { ArrowLeft, Award, BookOpen, Clock, FileText, History, LayoutDashboard, Printer, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ContentPage } from '@/components/layout/content-page'
import { AcademicsSection } from '@/components/student-profile/AcademicsSection'
import { AttendanceSection } from '@/components/student-profile/AttendanceSection'
import { BehaviorSection } from '@/components/student-profile/BehaviorSection'
import { CompetencyProgressSection } from '@/components/student-profile/CompetencyProgressSection'
import { DocumentsSection } from '@/components/student-profile/DocumentsSection'
import { OverviewSection } from '@/components/student-profile/OverviewSection'
import { TimelineSection } from '@/components/student-profile/TimelineSection'
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStudentCompetencyProgress } from '@/features/competencies'
import {
  useStudentAcademics,
  useStudentAttendance,
  useStudentBehavior,
  useStudentDocuments,
  useStudentOverview,
  useStudentTimeline,
} from '@/features/student-profile'
import { useAuthStore } from '@/store/auth-store'
import { useDirection } from '@/hooks/use-direction'

export default function StudentProfilePage({ studentId }: { studentId: string }) {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  const [activeTab, setActiveTab] = useState('overview')

  const overviewQuery = useStudentOverview(studentId)
  const academicsQuery = useStudentAcademics(studentId, activeTab === 'academics')
  const competenciesQuery = useStudentCompetencyProgress(studentId, activeTab === 'competencies')
  const attendanceQuery = useStudentAttendance(studentId, activeTab === 'attendance')
  const behaviorQuery = useStudentBehavior(studentId, activeTab === 'behavior')
  const documentsQuery = useStudentDocuments(studentId, activeTab === 'documents')
  const timelineQuery = useStudentTimeline(studentId, activeTab === 'timeline')

  const backPath = user?.role === 'admin' || user?.role === 'manager' ? '/admin/students' : '/teacher/students'

  if (overviewQuery.isLoading) {
    return (
      <ContentPage title={t('studentProfile.title', 'Student 360° Profile')}>
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <div className="grid gap-4 sm:grid-cols-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </ContentPage>
    )
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    const err = overviewQuery.error as AxiosError<{ message?: string }> | null
    const status = err?.response?.status
    return (
      <ContentPage title={t('studentProfile.title', 'Student 360° Profile')}>
        <div className="space-y-4">
          <Button variant="outline" size="sm" onClick={() => navigate({ to: backPath as never })}>
            <ArrowLeft className="h-4 w-4 ltr:mr-2 rtl:ml-2 rtl:rotate-180" />
            {t('common.back', 'Back')}
          </Button>
          <Alert variant="destructive">
            <AlertDescription>
              {status === 403
                ? t('studentProfile.errors.forbidden', 'You do not have permission to view this student profile.')
                : err?.response?.data?.message ?? t('studentProfile.errors.notFound', 'Student profile could not be loaded.')}
            </AlertDescription>
          </Alert>
        </div>
      </ContentPage>
    )
  }

  const overview = overviewQuery.data
  const fullName = `${overview.student.last_name} ${overview.student.first_name}`

  return (
    <ContentPage
      title={fullName}
      description={`${overview.enrollment.class.name} · ${overview.enrollment.academic_year.name}${overview.enrollment.institution ? ` · ${overview.enrollment.institution.name}` : ''}`}
      rtl={isRTL}
      headerActions={
        <div className="flex items-center gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={() => navigate({ to: backPath as never })}>
            <ArrowLeft className="h-4 w-4 ltr:mr-1 rtl:ml-1 rtl:rotate-180" />
            <span className="hidden sm:inline">{t('studentProfile.actions.directory', 'Students')}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
            <span className="hidden sm:inline">{t('studentProfile.documents.printReport', 'Print')}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Identity Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-base">{fullName}</span>
            {overview.student.student_number && (
              <Badge variant="secondary">#{overview.student.student_number}</Badge>
            )}
            <Badge variant="outline">{overview.enrollment.class.name}</Badge>
            <span className="inline-flex items-center gap-1.5 text-sm">
              <span>{overview.enrollment.academic_year.name}</span>
              {overview.enrollment.academic_year.status && (
                <AcademicYearStatusBadge status={overview.enrollment.academic_year.status} />
              )}
            </span>
          </div>
          {overview.permissions.year_locked && (
            <Badge variant="outline" className="text-amber-700 border-amber-300 dark:text-amber-300">
              {t('studentProfile.yearLocked', 'Archived / Read-only year')}
            </Badge>
          )}
        </div>

        {/* Section Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 justify-start print:hidden">
            <TabsTrigger value="overview" className="gap-1.5">
              <LayoutDashboard className="h-4 w-4" />
              {t('studentProfile.tabs.overview', 'Overview')}
            </TabsTrigger>
            <TabsTrigger value="academics" className="gap-1.5">
              <BookOpen className="h-4 w-4" />
              {t('studentProfile.tabs.academics', 'Academic Performance')}
            </TabsTrigger>
            <TabsTrigger value="competencies" className="gap-1.5">
              <Award className="h-4 w-4" />
              {t('competencies.student.tab', 'Competencies')}
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-1.5">
              <Clock className="h-4 w-4" />
              {t('studentProfile.tabs.attendance', 'Attendance')}
            </TabsTrigger>
            <TabsTrigger value="behavior" className="gap-1.5">
              <ShieldAlert className="h-4 w-4" />
              {t('studentProfile.tabs.behavior', 'Behavior')}
            </TabsTrigger>
            <TabsTrigger value="documents" className="gap-1.5">
              <FileText className="h-4 w-4" />
              {t('studentProfile.tabs.documents', 'Documents')}
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-1.5">
              <History className="h-4 w-4" />
              {t('studentProfile.tabs.timeline', 'Timeline')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewSection data={overview} onNavigateTab={setActiveTab} />
          </TabsContent>

          <TabsContent value="academics">
            <TabState query={academicsQuery}>
              {(data) => <AcademicsSection data={data} />}
            </TabState>
          </TabsContent>

          <TabsContent value="competencies">
            <TabState query={competenciesQuery}>
              {(data) => <CompetencyProgressSection data={data} />}
            </TabState>
          </TabsContent>

          <TabsContent value="attendance">
            <TabState query={attendanceQuery}>
              {(data) => <AttendanceSection studentId={studentId} data={data} />}
            </TabState>
          </TabsContent>

          <TabsContent value="behavior">
            <TabState query={behaviorQuery}>
              {(data) => <BehaviorSection studentId={studentId} data={data} />}
            </TabState>
          </TabsContent>

          <TabsContent value="documents">
            <TabState query={documentsQuery}>
              {(data) => <DocumentsSection studentId={studentId} data={data} onPrintReport={() => window.print()} />}
            </TabState>
          </TabsContent>

          <TabsContent value="timeline">
            <TabState query={timelineQuery}>
              {(data) => <TimelineSection data={data} />}
            </TabState>
          </TabsContent>
        </Tabs>
      </div>
    </ContentPage>
  )
}

function TabState<T>({
  query,
  children,
}: {
  query: { isLoading: boolean; isError: boolean; data?: T }
  children: (data: T) => React.ReactNode
}) {
  const { t } = useTranslation()
  if (query.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }
  if (query.isError || !query.data) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{t('studentProfile.errors.sectionLoad', 'Could not load this section.')}</AlertDescription>
      </Alert>
    )
  }
  return <>{children(query.data)}</>
}
