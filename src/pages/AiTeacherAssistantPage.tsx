import { useEffect, useState } from 'react'
import type { AxiosError } from 'axios'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Loader2,
  Printer,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserSearch,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ContentPage } from '@/components/layout/content-page'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  useAiHistory,
  useAiUsage,
  useAnalyzeStudent,
  useApproveAiDraft,
  useDiscardAiDraft,
  useGenerateAssessment,
  useGenerateEducationalContent,
  useGenerateLessonPrep,
  useSaveAiAsLessonPrep,
  useUpdateAiDraft,
  type AiGeneration,
  type AiLanguage,
} from '@/features/ai-assistant'
import { useCompetencyList } from '@/features/competencies'
import { useGradeClasses, useGradeStudents } from '@/features/grades/api/use-grades'
import { useAcademicYear } from '@/hooks/use-academic-year'
import { useDirection } from '@/hooks/use-direction'
import { useLevels, useSubjects } from '@/hooks/use-subjects'
import { getAcademicYear } from '@/utils/academic-year'

const QUESTION_TYPES = ['mcq', 'short_answer', 'problem_solving', 'true_false'] as const

export default function AiTeacherAssistantPage() {
  const { t, i18n } = useTranslation()
  const { isRTL } = useDirection()
  const defaultLang: AiLanguage = i18n.language === 'fr' ? 'fr' : i18n.language === 'en' ? 'en' : 'ar'

  const { data: usage } = useAiUsage()
  const { data: history = [] } = useAiHistory()
  const { data: subjects = [] } = useSubjects()
  const { data: levels = [] } = useLevels()
  const { data: competencies = [] } = useCompetencyList()

  const academicYear = useAcademicYear()
  const yearName = academicYear.selected?.name ?? getAcademicYear()
  const { data: classes = [] } = useGradeClasses(yearName, academicYear.selected?.id)

  const lessonMut = useGenerateLessonPrep()
  const assessMut = useGenerateAssessment()
  const contentMut = useGenerateEducationalContent()
  const analysisMut = useAnalyzeStudent()
  const updateMut = useUpdateAiDraft()
  const approveMut = useApproveAiDraft()
  const saveLessonMut = useSaveAiAsLessonPrep()
  const discardMut = useDiscardAiDraft()

  const [activeGeneration, setActiveGeneration] = useState<AiGeneration | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [editedJson, setEditedJson] = useState('')

  // Form states
  const [lp, setLp] = useState({ subject: '', level: '', topic: '', learning_unit: '', duration_minutes: 45, competency_id: 'none', language: defaultLang })
  const [asForm, setAsForm] = useState({
    subject: '',
    level: '',
    topic: '',
    assessment_type: 'quiz' as 'quiz' | 'test' | 'exam',
    question_types: ['mcq', 'short_answer'] as string[],
    difficulty: 'mixed' as 'easy' | 'medium' | 'hard' | 'mixed',
    question_count: 5,
    language: defaultLang,
  })
  const [ec, setEc] = useState({
    subject: '',
    level: '',
    topic: '',
    content_type: 'revision_exercises' as 'revision_exercises' | 'remediation_activities' | 'differentiated_exercises',
    target_group: 'mixed' as 'struggling' | 'average' | 'advanced' | 'mixed',
    competency_id: 'none',
    language: defaultLang,
  })
  const [saClassId, setSaClassId] = useState('')
  const [saStudentId, setSaStudentId] = useState('')
  const [saLang, setSaLang] = useState<AiLanguage>(defaultLang)
  const { data: classStudents = [] } = useGradeStudents(saClassId || '', 1)

  useEffect(() => {
    if (!saClassId && classes.length > 0) setSaClassId(classes[0].id)
  }, [classes, saClassId])

  useEffect(() => {
    if (activeGeneration) {
      setEditedJson(JSON.stringify(activeGeneration.content ?? {}, null, 2))
      setEditMode(false)
    }
  }, [activeGeneration])

  const onError = (e: unknown) => {
    const err = e as AxiosError<{ message?: string }>
    toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
  }

  const runLessonPrep = async () => {
    try {
      const res = await lessonMut.mutateAsync({
        subject: lp.subject,
        level: lp.level,
        topic: lp.topic,
        learning_unit: lp.learning_unit || undefined,
        duration_minutes: lp.duration_minutes,
        competency_id: lp.competency_id !== 'none' ? Number(lp.competency_id) : null,
        language: lp.language,
      })
      setActiveGeneration(res)
      toast.success(t('aiAssistant.messages.generated', 'AI draft generated'))
    } catch (e) {
      onError(e)
    }
  }

  const runAssessment = async () => {
    try {
      const res = await assessMut.mutateAsync(asForm)
      setActiveGeneration(res)
      toast.success(t('aiAssistant.messages.generated', 'AI draft generated'))
    } catch (e) {
      onError(e)
    }
  }

  const runContent = async () => {
    try {
      const res = await contentMut.mutateAsync({
        subject: ec.subject,
        level: ec.level,
        topic: ec.topic,
        content_type: ec.content_type,
        target_group: ec.target_group,
        competency_id: ec.competency_id !== 'none' ? Number(ec.competency_id) : null,
        language: ec.language,
      })
      setActiveGeneration(res)
      toast.success(t('aiAssistant.messages.generated', 'AI draft generated'))
    } catch (e) {
      onError(e)
    }
  }

  const runAnalysis = async () => {
    if (!saStudentId) return
    try {
      const res = await analysisMut.mutateAsync({ grade_student_id: saStudentId, language: saLang })
      setActiveGeneration(res)
      toast.success(t('aiAssistant.messages.generated', 'AI draft generated'))
    } catch (e) {
      onError(e)
    }
  }

  const saveEdit = async () => {
    if (!activeGeneration) return
    try {
      const parsed = JSON.parse(editedJson)
      const updated = await updateMut.mutateAsync({ id: activeGeneration.id, edited_content: parsed })
      setActiveGeneration(updated)
      setEditMode(false)
      toast.success(t('aiAssistant.messages.edited', 'Draft updated'))
    } catch {
      toast.error(t('aiAssistant.messages.invalidJson', 'Invalid JSON format'))
    }
  }

  const approve = async () => {
    if (!activeGeneration) return
    try {
      const updated = await approveMut.mutateAsync(activeGeneration.id)
      setActiveGeneration(updated)
      toast.success(t('aiAssistant.messages.approved', 'Draft approved by teacher'))
    } catch (e) {
      onError(e)
    }
  }

  const saveToLessonPrep = async () => {
    if (!activeGeneration) return
    try {
      await saveLessonMut.mutateAsync(activeGeneration.id)
      toast.success(t('aiAssistant.messages.savedToLessons', 'Saved to Lesson Preparations'))
    } catch (e) {
      onError(e)
    }
  }

  const discard = async () => {
    if (!activeGeneration) return
    try {
      await discardMut.mutateAsync(activeGeneration.id)
      setActiveGeneration(null)
      toast.success(t('aiAssistant.messages.discarded', 'Draft discarded'))
    } catch (e) {
      onError(e)
    }
  }

  const busy = lessonMut.isPending || assessMut.isPending || contentMut.isPending || analysisMut.isPending

  return (
    <ContentPage
      title={t('aiAssistant.title', 'AI Teacher Assistant')}
      description={t('aiAssistant.description', 'Generate editable lesson drafts, assessments, exercises, and anonymized student analysis.')}
      rtl={isRTL}
      headerActions={
        usage && (
          <div className="flex items-center gap-2 text-xs">
            <Badge variant="outline">
              {usage.provider} · {usage.model}
            </Badge>
            <Badge variant={usage.remaining_today > 0 ? 'secondary' : 'destructive'}>
              {t('aiAssistant.quota', {
                remaining: usage.remaining_today,
                limit: usage.daily_limit,
                defaultValue: '{{remaining}}/{{limit}} left today',
              })}
            </Badge>
          </div>
        )
      }
    >
      <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Safeguard & Provider Alerts */}
        {usage && !usage.configured && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t('aiAssistant.notConfigured', 'AI provider API key is not configured on the server. Set GEMINI_API_KEY or OPENAI_API_KEY in backend .env.')}
            </AlertDescription>
          </Alert>
        )}

        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription>
            {t(
              'aiAssistant.disclaimer',
              'AI suggestions are drafts only and are clearly separated from verified curriculum content. You remain responsible for reviewing and approving all content before use. No grades or disciplinary decisions are ever generated automatically.'
            )}
          </AlertDescription>
        </Alert>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Generator Forms */}
          <div className="lg:col-span-5 space-y-4 print:hidden">
            <Tabs defaultValue="lesson_prep" className="space-y-3">
              <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto">
                <TabsTrigger value="lesson_prep" className="text-xs gap-1 py-2">
                  <BookOpen className="h-3.5 w-3.5" />
                  {t('aiAssistant.tabs.lessonPrep', 'Lessons')}
                </TabsTrigger>
                <TabsTrigger value="assessment" className="text-xs gap-1 py-2">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  {t('aiAssistant.tabs.assessment', 'Exams')}
                </TabsTrigger>
                <TabsTrigger value="content" className="text-xs gap-1 py-2">
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  {t('aiAssistant.tabs.content', 'Exercises')}
                </TabsTrigger>
                <TabsTrigger value="analysis" className="text-xs gap-1 py-2">
                  <UserSearch className="h-3.5 w-3.5" />
                  {t('aiAssistant.tabs.analysis', 'Analysis')}
                </TabsTrigger>
              </TabsList>

              {/* 1. Lesson Prep */}
              <TabsContent value="lesson_prep">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t('aiAssistant.lessonPrep.title', 'Lesson Preparation Draft')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <SubjectLevelPickers
                      subject={lp.subject}
                      level={lp.level}
                      subjects={subjects}
                      levels={levels}
                      isRTL={isRTL}
                      onSubject={(v) => setLp({ ...lp, subject: v })}
                      onLevel={(v) => setLp({ ...lp, level: v })}
                    />
                    <div className="space-y-1">
                      <Label className="text-xs">{t('aiAssistant.fields.topic', 'Lesson Topic')}</Label>
                      <Input value={lp.topic} onChange={(e) => setLp({ ...lp, topic: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.unit', 'Learning Unit')}</Label>
                        <Input value={lp.learning_unit} onChange={(e) => setLp({ ...lp, learning_unit: e.target.value })} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.duration', 'Duration (min)')}</Label>
                        <Input type="number" min={15} max={180} value={lp.duration_minutes} onChange={(e) => setLp({ ...lp, duration_minutes: Number(e.target.value) })} />
                      </div>
                    </div>
                    {competencies.length > 0 && (
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.verifiedCompetency', 'Verified Competency (optional)')}</Label>
                        <Select value={lp.competency_id} onValueChange={(v) => setLp({ ...lp, competency_id: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">{t('common.none', 'None')}</SelectItem>
                            {competencies.map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>{isRTL && c.title_ar ? c.title_ar : c.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <LanguagePicker value={lp.language} onChange={(v) => setLp({ ...lp, language: v })} />
                    <Button className="w-full" onClick={runLessonPrep} disabled={busy || !lp.subject || !lp.level || !lp.topic.trim()}>
                      {busy ? <Loader2 className="h-4 w-4 animate-spin ltr:mr-2 rtl:ml-2" /> : <Sparkles className="h-4 w-4 ltr:mr-2 rtl:ml-2" />}
                      {t('aiAssistant.generate', 'Generate Draft')}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 2. Assessment Generator */}
              <TabsContent value="assessment">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t('aiAssistant.assessment.title', 'Assessment Generator')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <SubjectLevelPickers
                      subject={asForm.subject}
                      level={asForm.level}
                      subjects={subjects}
                      levels={levels}
                      isRTL={isRTL}
                      onSubject={(v) => setAsForm({ ...asForm, subject: v })}
                      onLevel={(v) => setAsForm({ ...asForm, level: v })}
                    />
                    <div className="space-y-1">
                      <Label className="text-xs">{t('aiAssistant.fields.topic', 'Topic')}</Label>
                      <Input value={asForm.topic} onChange={(e) => setAsForm({ ...asForm, topic: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">{t('studentProfile.fields.type', 'Type')}</Label>
                        <Select value={asForm.assessment_type} onValueChange={(v) => setAsForm({ ...asForm, assessment_type: v as typeof asForm.assessment_type })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="quiz">{t('aiAssistant.assessment.quiz', 'Quiz')}</SelectItem>
                            <SelectItem value="test">{t('aiAssistant.assessment.test', 'Test')}</SelectItem>
                            <SelectItem value="exam">{t('aiAssistant.assessment.exam', 'Exam')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.difficulty', 'Difficulty')}</Label>
                        <Select value={asForm.difficulty} onValueChange={(v) => setAsForm({ ...asForm, difficulty: v as typeof asForm.difficulty })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">{t('aiAssistant.difficulty.easy', 'Easy')}</SelectItem>
                            <SelectItem value="medium">{t('aiAssistant.difficulty.medium', 'Medium')}</SelectItem>
                            <SelectItem value="hard">{t('aiAssistant.difficulty.hard', 'Hard')}</SelectItem>
                            <SelectItem value="mixed">{t('aiAssistant.difficulty.mixed', 'Mixed')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.count', 'Questions')}</Label>
                        <Input type="number" min={1} max={20} value={asForm.question_count} onChange={(e) => setAsForm({ ...asForm, question_count: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t('aiAssistant.fields.questionTypes', 'Question Types')}</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {QUESTION_TYPES.map((qt) => (
                          <label key={qt} className="flex items-center gap-2 text-xs">
                            <Checkbox
                              checked={asForm.question_types.includes(qt)}
                              onCheckedChange={(c) => {
                                const next = c
                                  ? [...asForm.question_types, qt]
                                  : asForm.question_types.filter((x) => x !== qt)
                                setAsForm({ ...asForm, question_types: next })
                              }}
                            />
                            <span>{t(`aiAssistant.qTypes.${qt}`, qt)}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <LanguagePicker value={asForm.language} onChange={(v) => setAsForm({ ...asForm, language: v })} />
                    <Button className="w-full" onClick={runAssessment} disabled={busy || !asForm.subject || !asForm.level || !asForm.topic.trim() || asForm.question_types.length === 0}>
                      {busy ? <Loader2 className="h-4 w-4 animate-spin ltr:mr-2 rtl:ml-2" /> : <Sparkles className="h-4 w-4 ltr:mr-2 rtl:ml-2" />}
                      {t('aiAssistant.generate', 'Generate Draft')}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 3. Educational Content */}
              <TabsContent value="content">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t('aiAssistant.content.title', 'Educational Content & Exercises')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <SubjectLevelPickers
                      subject={ec.subject}
                      level={ec.level}
                      subjects={subjects}
                      levels={levels}
                      isRTL={isRTL}
                      onSubject={(v) => setEc({ ...ec, subject: v })}
                      onLevel={(v) => setEc({ ...ec, level: v })}
                    />
                    <div className="space-y-1">
                      <Label className="text-xs">{t('aiAssistant.fields.topic', 'Topic')}</Label>
                      <Input value={ec.topic} onChange={(e) => setEc({ ...ec, topic: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">{t('studentProfile.fields.type', 'Type')}</Label>
                        <Select value={ec.content_type} onValueChange={(v) => setEc({ ...ec, content_type: v as typeof ec.content_type })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="revision_exercises">{t('aiAssistant.contentTypes.revision', 'Revision')}</SelectItem>
                            <SelectItem value="remediation_activities">{t('aiAssistant.contentTypes.remediation', 'Remediation')}</SelectItem>
                            <SelectItem value="differentiated_exercises">{t('aiAssistant.contentTypes.differentiated', 'Differentiated')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">{t('aiAssistant.fields.targetGroup', 'Target Group')}</Label>
                        <Select value={ec.target_group} onValueChange={(v) => setEc({ ...ec, target_group: v as typeof ec.target_group })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="struggling">{t('aiAssistant.groups.struggling', 'Needs support')}</SelectItem>
                            <SelectItem value="average">{t('aiAssistant.groups.average', 'Average')}</SelectItem>
                            <SelectItem value="advanced">{t('aiAssistant.groups.advanced', 'Advanced')}</SelectItem>
                            <SelectItem value="mixed">{t('aiAssistant.groups.mixed', 'Mixed')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <LanguagePicker value={ec.language} onChange={(v) => setEc({ ...ec, language: v })} />
                    <Button className="w-full" onClick={runContent} disabled={busy || !ec.subject || !ec.level || !ec.topic.trim()}>
                      {busy ? <Loader2 className="h-4 w-4 animate-spin ltr:mr-2 rtl:ml-2" /> : <Sparkles className="h-4 w-4 ltr:mr-2 rtl:ml-2" />}
                      {t('aiAssistant.generate', 'Generate Draft')}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 4. Student Analysis (Anonymized) */}
              <TabsContent value="analysis">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t('aiAssistant.analysis.title', 'Anonymized Student Analysis')}</CardTitle>
                    <CardDescription>{t('aiAssistant.analysis.privacyNote', 'Student names and IDs are stripped before sending data to the AI provider.')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs">{t('studentProfile.fields.class', 'Class')}</Label>
                      <Select value={saClassId} onValueChange={(v) => { setSaClassId(v); setSaStudentId('') }}>
                        <SelectTrigger><SelectValue placeholder={t('common.select', 'Select class')} /></SelectTrigger>
                        <SelectContent>
                          {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">{t('studentProfile.fields.fullName', 'Student')}</Label>
                      <Select value={saStudentId} onValueChange={setSaStudentId}>
                        <SelectTrigger><SelectValue placeholder={t('common.select', 'Select student')} /></SelectTrigger>
                        <SelectContent>
                          {classStudents.map((s) => (
                            <SelectItem key={s.id} value={s.id}>{s.last_name} {s.first_name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <LanguagePicker value={saLang} onChange={setSaLang} />
                    <Button className="w-full" onClick={runAnalysis} disabled={busy || !saStudentId}>
                      {busy ? <Loader2 className="h-4 w-4 animate-spin ltr:mr-2 rtl:ml-2" /> : <Sparkles className="h-4 w-4 ltr:mr-2 rtl:ml-2" />}
                      {t('aiAssistant.analysis.run', 'Analyze Progress')}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Recent Drafts History */}
            {history.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{t('aiAssistant.historyTitle', 'Recent AI Drafts')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 max-h-60 overflow-y-auto">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveGeneration(item)}
                      className={`w-full text-left rounded-md border p-2 text-xs flex items-center justify-between hover:bg-muted/50 ${
                        activeGeneration?.id === item.id ? 'border-primary bg-primary/5' : ''
                      }`}
                    >
                      <span className="truncate font-medium">
                        {t(`aiAssistant.tabs.${item.feature === 'lesson_prep' ? 'lessonPrep' : item.feature === 'educational_content' ? 'content' : item.feature === 'student_analysis' ? 'analysis' : 'assessment'}`, item.feature)}
                        {' · '}
                        {String(item.input_params?.topic ?? item.created_at.slice(0, 10))}
                      </span>
                      <Badge variant={item.status === 'approved' ? 'default' : 'outline'} className="text-[10px]">
                        {item.status}
                      </Badge>
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right: Preview, Edit & Approval Panel */}
          <div className="lg:col-span-7">
            <Card className="h-full">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-4 w-4 text-primary" />
                    {t('aiAssistant.previewTitle', 'AI Draft Review & Approval')}
                  </CardTitle>
                  {activeGeneration && (
                    <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{t('aiAssistant.badgeAiGenerated', 'AI-Generated Suggestion')}</Badge>
                      <Badge variant={activeGeneration.status === 'approved' ? 'default' : 'outline'}>
                        {activeGeneration.status === 'approved'
                          ? t('aiAssistant.statusApproved', 'Approved by Teacher')
                          : t('aiAssistant.statusPending', 'Pending Teacher Approval')}
                      </Badge>
                    </CardDescription>
                  )}
                </div>
                {activeGeneration && (
                  <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                    <Button size="sm" variant="outline" onClick={() => setEditMode(!editMode)}>
                      {editMode ? t('common.cancel', 'Cancel') : t('common.edit', 'Edit')}
                    </Button>
                    {activeGeneration.status !== 'approved' && (
                      <Button size="sm" onClick={approve} disabled={approveMut.isPending}>
                        <CheckCircle2 className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                        {t('aiAssistant.approve', 'Approve')}
                      </Button>
                    )}
                    {activeGeneration.feature === 'lesson_prep' && activeGeneration.status === 'approved' && (
                      <Button size="sm" variant="secondary" onClick={saveToLessonPrep} disabled={saveLessonMut.isPending}>
                        <Save className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                        {t('aiAssistant.saveToLessons', 'Save to Lessons')}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => window.print()}>
                      <Printer className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={discard}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-4">
                {!activeGeneration ? (
                  <div className="flex min-h-72 items-center justify-center rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                    {t('aiAssistant.emptyPreview', 'Fill in a form on the left to generate an editable pedagogical draft.')}
                  </div>
                ) : editMode ? (
                  <div className="space-y-3">
                    <Textarea rows={18} className="font-mono text-xs" dir="ltr" value={editedJson} onChange={(e) => setEditedJson(e.target.value)} />
                    <Button onClick={saveEdit} disabled={updateMut.isPending}>
                      <Save className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                      {t('common.save', 'Save Edits')}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <StructuredDraftView content={activeGeneration.content ?? {}} />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ContentPage>
  )
}

function SubjectLevelPickers({
  subject,
  level,
  subjects,
  levels,
  isRTL,
  onSubject,
  onLevel,
}: {
  subject: string
  level: string
  subjects: { id: number; name: string; name_ar: string }[]
  levels: { id: number; name: string }[]
  isRTL: boolean
  onSubject: (v: string) => void
  onLevel: (v: string) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="space-y-1">
        <Label className="text-xs">{t('studentProfile.fields.subject', 'Subject')}</Label>
        <Select value={subject} onValueChange={onSubject}>
          <SelectTrigger><SelectValue placeholder={t('common.select', 'Select')} /></SelectTrigger>
          <SelectContent>
            {subjects.map((s) => (
              <SelectItem key={s.id} value={isRTL && s.name_ar ? s.name_ar : s.name}>
                {isRTL && s.name_ar ? s.name_ar : s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t('competencies.framework.level', 'Level')}</Label>
        <Select value={level} onValueChange={onLevel}>
          <SelectTrigger><SelectValue placeholder={t('common.select', 'Select')} /></SelectTrigger>
          <SelectContent>
            {levels.map((l) => (
              <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

function LanguagePicker({ value, onChange }: { value: AiLanguage; onChange: (v: AiLanguage) => void }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-1">
      <Label className="text-xs">{t('aiAssistant.fields.language', 'Output Language')}</Label>
      <Select value={value} onValueChange={(v) => onChange(v as AiLanguage)}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ar">العربية</SelectItem>
          <SelectItem value="fr">Français</SelectItem>
          <SelectItem value="en">English</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

function StructuredDraftView({ content }: { content: Record<string, unknown> }) {
  return (
    <div className="space-y-3 text-sm">
      {Object.entries(content).map(([key, val]) => (
        <div key={key} className="rounded-md border p-3 space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {key.replace(/_/g, ' ')}
          </div>
          {Array.isArray(val) ? (
            <ul className="space-y-1.5 list-disc ltr:pl-4 rtl:pr-4">
              {val.map((item, idx) => (
                <li key={idx}>
                  {typeof item === 'object' && item !== null ? (
                    <div className="rounded bg-muted/40 p-2 text-xs space-y-0.5">
                      {Object.entries(item as Record<string, unknown>).map(([k, v]) => (
                        <div key={k}>
                          <strong>{k}:</strong> {Array.isArray(v) ? v.join(', ') : String(v ?? '—')}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span>{String(item)}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : typeof val === 'object' && val !== null ? (
            <pre className="text-xs whitespace-pre-wrap bg-muted/40 p-2 rounded">{JSON.stringify(val, null, 2)}</pre>
          ) : (
            <p className="whitespace-pre-line">{String(val ?? '')}</p>
          )}
        </div>
      ))}
    </div>
  )
}
