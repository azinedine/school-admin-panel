import { useTranslation } from 'react-i18next'
import { ContentPage } from '@/components/layout/content-page'
import { ParentChildSelector } from '@/components/parent/ParentChildSelector'
import { AttendanceSection } from '@/components/student-profile/AttendanceSection'
import { Skeleton } from '@/components/ui/skeleton'
import { useParentChildAttendance } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'

export default function ParentAttendancePage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { selected } = useParentChild()
  const { data, isLoading } = useParentChildAttendance(selected?.id)

  return (
    <ContentPage
      title={t('nav.attendance', 'Attendance')}
      description={selected ? `${selected.last_name} ${selected.first_name} · ${selected.class.name}` : undefined}
      rtl={isRTL}
      headerActions={<ParentChildSelector />}
    >
      {!selected ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          {t('parentPortal.noChildrenLinked', 'No children are linked to your account yet.')}
        </div>
      ) : isLoading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div dir={isRTL ? 'rtl' : 'ltr'}>
          <AttendanceSection studentId={selected.id} data={data} />
        </div>
      )}
    </ContentPage>
  )
}
