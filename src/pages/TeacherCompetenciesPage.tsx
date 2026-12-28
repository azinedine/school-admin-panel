import { useEffect, useMemo, useState } from 'react'
import { BarChart3, CheckSquare, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ClassAnalyticsTab } from '@/components/competencies/ClassAnalyticsTab'
import { EvaluationGridTab } from '@/components/competencies/EvaluationGridTab'
import { RemediationTab } from '@/components/competencies/RemediationTab'
import { ContentPage } from '@/components/layout/content-page'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCompetencyList } from '@/features/competencies'
import { useGradeClasses } from '@/features/grades/api/use-grades'
import { useAcademicYear } from '@/hooks/use-academic-year'
import { useDirection } from '@/hooks/use-direction'
import { useSubjects } from '@/hooks/use-subjects'
import { getAcademicYear } from '@/utils/academic-year'

export default function TeacherCompetenciesPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const academicYear = useAcademicYear()
  const selectedYearName = academicYear.selected?.name ?? getAcademicYear()

  const { data: classes = [] } = useGradeClasses(selectedYearName, academicYear.selected?.id)
  const { data: subjects = [] } = useSubjects()

  const [classId, setClassId] = useState<string>('')
  const [subjectId, setSubjectId] = useState<string>('all')
  const [competencyId, setCompetencyId] = useState<string>('')
  const [term, setTerm] = useState<number>(1)

  const { data: competencies = [] } = useCompetencyList({
    subject_id: subjectId !== 'all' ? Number(subjectId) : undefined,
  })

  useEffect(() => {
    if (!classId && classes.length > 0) {
      setClassId(classes[0].id)
    }
  }, [classes, classId])

  useEffect(() => {
    if (competencies.length > 0 && !competencies.some((c) => String(c.id) === competencyId)) {
      setCompetencyId(String(competencies[0].id))
    }
  }, [competencies, competencyId])

  const selectedCompetency = useMemo(
    () => competencies.find((c) => String(c.id) === competencyId),
    [competencies, competencyId]
  )

  return (
    <ContentPage
      title={t('competencies.workspace.title', 'Competency Tracking')}
      description={t('competencies.workspace.description', 'Evaluate student competencies, monitor acquisition rates, and manage remediation activities.')}
      rtl={isRTL}
    >
      <div className="space-y-4">
        {/* Selectors Bar */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border p-3 bg-muted/20 print:hidden">
          <div className="space-y-1">
            <Label className="text-xs">{t('studentProfile.fields.class', 'Class')}</Label>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger><SelectValue placeholder={t('common.select', 'Select class')} /></SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} {c.grade_level ? `(${c.grade_level})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">{t('studentProfile.fields.subject', 'Subject')}</Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common.all', 'All subjects')}</SelectItem>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>{isRTL && s.name_ar ? s.name_ar : s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">{t('competencies.framework.competency', 'Competency')}</Label>
            <Select value={competencyId} onValueChange={setCompetencyId}>
              <SelectTrigger><SelectValue placeholder={t('competencies.workspace.pickCompetency', 'Select competency')} /></SelectTrigger>
              <SelectContent>
                {competencies.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.code ? `${c.code} · ` : ''}{isRTL && c.title_ar ? c.title_ar : c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">{t('studentProfile.academics.term', 'Term')}</Label>
            <Select value={String(term)} onValueChange={(v) => setTerm(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">{t('pages.grades.term1', 'Term 1')}</SelectItem>
                <SelectItem value="2">{t('pages.grades.term2', 'Term 2')}</SelectItem>
                <SelectItem value="3">{t('pages.grades.term3', 'Term 3')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {!classId ? (
          <Alert>
            <AlertDescription>{t('competencies.workspace.noClass', 'Create or select a class first to evaluate competencies.')}</AlertDescription>
          </Alert>
        ) : (
          <Tabs defaultValue="evaluate" className="space-y-4">
            <TabsList className="print:hidden">
              <TabsTrigger value="evaluate" className="gap-1.5">
                <CheckSquare className="h-4 w-4" />
                {t('competencies.workspace.tabEvaluate', 'Evaluate')}
              </TabsTrigger>
              <TabsTrigger value="analytics" className="gap-1.5">
                <BarChart3 className="h-4 w-4" />
                {t('competencies.workspace.tabAnalytics', 'Class Analytics')}
              </TabsTrigger>
              <TabsTrigger value="remediation" className="gap-1.5">
                <Wrench className="h-4 w-4" />
                {t('competencies.workspace.tabRemediation', 'Remediation')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="evaluate">
              {selectedCompetency ? (
                <EvaluationGridTab
                  classId={classId}
                  competency={selectedCompetency}
                  term={term}
                  isReadOnly={academicYear.isReadOnly}
                />
              ) : (
                <Alert>
                  <AlertDescription>
                    {t('competencies.workspace.noCompetencies', 'No competencies configured for this subject yet. Ask an administrator to configure them.')}
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            <TabsContent value="analytics">
              <ClassAnalyticsTab classId={classId} term={term} />
            </TabsContent>

            <TabsContent value="remediation">
              <RemediationTab
                classId={classId}
                competency={selectedCompetency}
                term={term}
                isReadOnly={academicYear.isReadOnly}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </ContentPage>
  )
}
