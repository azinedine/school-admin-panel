import { ContentPage } from '@/components/layout/content-page'
import { ParentChildSelector } from '@/components/parent/ParentChildSelector'
import { AcademicsSection } from '@/components/student-profile/AcademicsSection'
import { CompetencyProgressSection } from '@/components/student-profile/CompetencyProgressSection'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useParentChildAcademics } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'
import { useTranslation } from 'react-i18next'

export default function ParentGradesPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { selected } = useParentChild()
  const { data, isLoading } = useParentChildAcademics(selected?.id)

  return (
    <ContentPage
      title={t('nav.grades', 'Grades & Progress')}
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
        <Tabs defaultValue="grades" className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
          <TabsList className="flex flex-wrap h-auto">
            <TabsTrigger value="grades">{t('parentPortal.academics.tabGrades', 'Grades & Results')}</TabsTrigger>
            <TabsTrigger value="competencies">{t('competencies.student.tab', 'Competencies')}</TabsTrigger>
            <TabsTrigger value="observations">{t('parentPortal.academics.tabObservations', 'Teacher Observations')}</TabsTrigger>
          </TabsList>

          <TabsContent value="grades">
            <AcademicsSection data={data.academics} />
          </TabsContent>

          <TabsContent value="competencies">
            <CompetencyProgressSection data={data.competencies} />
          </TabsContent>

          <TabsContent value="observations">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('parentPortal.academics.tabObservations', 'Teacher Observations')}</CardTitle>
              </CardHeader>
              <CardContent>
                {data.teacher_observations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('parentPortal.academics.noObservations', 'No teacher observations recorded yet.')}</p>
                ) : (
                  <div className="space-y-2">
                    {data.teacher_observations.map((obs) => (
                      <div key={obs.id} className="rounded-md border p-3 text-sm">
                        <div className="text-xs text-muted-foreground">{obs.date} · {obs.observation_type}</div>
                        <p className="mt-1">{obs.notes}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </ContentPage>
  )
}
