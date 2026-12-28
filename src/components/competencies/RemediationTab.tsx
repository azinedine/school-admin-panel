import { useState } from 'react'
import type { AxiosError } from 'axios'
import { CheckCircle2, Plus, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { CompetencyLevelBadge } from './CompetencyLevelBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  useClassCompetencyAnalytics,
  useCreateRemediation,
  useRemediations,
  useUpdateRemediationStatus,
  useUpdateRemediationStudentProgress,
  type Competency,
  type CompetencyLevel,
  type RemediationStatus,
} from '@/features/competencies'
import { useGradeStudents } from '@/features/grades/api/use-grades'
import { useDirection } from '@/hooks/use-direction'

const LEVELS: CompetencyLevel[] = ['non_acquired', 'in_progress', 'acquired', 'mastered']

export function RemediationTab({
  classId,
  competency,
  term,
  isReadOnly,
}: {
  classId: string
  competency?: Competency
  term: number
  isReadOnly: boolean
}) {
  const { t } = useTranslation()
  const { isRTL } = useDirection()

  const { data: activities = [], isLoading } = useRemediations(classId)
  const { data: students = [] } = useGradeStudents(classId, term)
  const { data: analytics } = useClassCompetencyAnalytics(classId, term)

  const createMutation = useCreateRemediation(classId)
  const statusMutation = useUpdateRemediationStatus(classId)
  const progressMutation = useUpdateRemediationStudentProgress(classId)

  const [createOpen, setCreateOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [activityDate, setActivityDate] = useState(new Date().toISOString().slice(0, 10))
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])

  const openCreate = () => {
    const suggested = (analytics?.students_requiring_remediation ?? [])
      .filter((st) => !competency || st.weak_competencies.some((wc) => wc.competency_id === competency.id))
      .map((st) => st.student_id)
    setSelectedStudents(suggested)
    setTitle('')
    setDescription('')
    setCreateOpen(true)
  }

  const toggleStudent = (id: string) => {
    setSelectedStudents((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleCreate = async () => {
    if (!competency || !title.trim() || selectedStudents.length === 0) return
    try {
      await createMutation.mutateAsync({
        competency_id: competency.id,
        title: title.trim(),
        description: description.trim() || undefined,
        activity_date: activityDate,
        student_ids: selectedStudents,
      })
      toast.success(t('competencies.remediation.created', 'Remediation activity created'))
      setCreateOpen(false)
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handlePostLevel = async (activityId: number, studentId: string, postLevel: CompetencyLevel) => {
    try {
      await progressMutation.mutateAsync({
        activityId,
        studentId,
        post_level: postLevel,
        completed: true,
        term,
      })
      toast.success(t('competencies.remediation.progressUpdated', 'Post-remediation progress saved'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wrench className="h-4 w-4" />
              {t('competencies.remediation.title', 'Remediation Activities')}
            </CardTitle>
            <CardDescription>{t('competencies.remediation.description', 'Create targeted remediation activities linked to competencies and track student progress afterwards.')}</CardDescription>
          </div>
          {!isReadOnly && competency && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
              {t('competencies.remediation.newActivity', 'New Remediation')}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : activities.length === 0 ? (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t('competencies.remediation.empty', 'No remediation activities created for this class yet.')}
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((act) => (
                <div key={act.id} className="rounded-lg border p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm flex flex-wrap items-center gap-2">
                        <span>{act.title}</span>
                        {act.competency && (
                          <Badge variant="outline">
                            {isRTL && act.competency.title_ar ? act.competency.title_ar : act.competency.title}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {act.activity_date} {act.teacher ? `· ${act.teacher}` : ''}
                      </div>
                      {act.description && <p className="text-xs mt-1">{act.description}</p>}
                    </div>
                    <Select
                      disabled={isReadOnly}
                      value={act.status}
                      onValueChange={(v) => statusMutation.mutate({ id: act.id, status: v as RemediationStatus })}
                    >
                      <SelectTrigger className="h-8 w-36 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planned">{t('competencies.remediation.statuses.planned', 'Planned')}</SelectItem>
                        <SelectItem value="in_progress">{t('competencies.remediation.statuses.in_progress', 'In Progress')}</SelectItem>
                        <SelectItem value="completed">{t('competencies.remediation.statuses.completed', 'Completed')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {act.students && act.students.length > 0 && (
                    <div className="divide-y rounded-md border">
                      {act.students.map((st) => (
                        <div key={st.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 text-xs">
                          <div className="flex items-center gap-2">
                            {st.completed && <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />}
                            <span className="font-medium">{st.student_name}</span>
                            {st.initial_level && (
                              <span className="text-muted-foreground flex items-center gap-1">
                                ({t('competencies.remediation.before', 'Before')}: <CompetencyLevelBadge level={st.initial_level} />)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">{t('competencies.remediation.after', 'After')}:</span>
                            <Select
                              disabled={isReadOnly}
                              value={st.post_level ?? undefined}
                              onValueChange={(v) => handlePostLevel(act.id, st.grade_student_id, v as CompetencyLevel)}
                            >
                              <SelectTrigger className="h-7 w-40 text-xs">
                                <SelectValue placeholder={t('common.select', 'Evaluate...')} />
                              </SelectTrigger>
                              <SelectContent>
                                {LEVELS.map((l) => (
                                  <SelectItem key={l} value={l}>
                                    <CompetencyLevelBadge level={l} />
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Remediation Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('competencies.remediation.newActivity', 'New Remediation Activity')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {competency && (
              <div className="text-xs text-muted-foreground">
                {t('competencies.framework.competency', 'Competency')}:{' '}
                <strong className="text-foreground">{isRTL && competency.title_ar ? competency.title_ar : competency.title}</strong>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label>{t('competencies.remediation.activityTitle', 'Activity Title')}</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Guided Practice Session" />
              </div>
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label>{t('studentProfile.fields.date', 'Date')}</Label>
                <Input type="date" value={activityDate} onChange={(e) => setActivityDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('common.description', 'Description')}</Label>
              <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.remediation.selectStudents', 'Students')} ({selectedStudents.length})</Label>
              <div className="max-h-48 overflow-y-auto rounded-md border divide-y">
                {students.map((st) => (
                  <label key={st.id} className="flex items-center gap-2 p-2 text-xs cursor-pointer hover:bg-muted/40">
                    <Checkbox
                      checked={selectedStudents.includes(st.id)}
                      onCheckedChange={() => toggleStudent(st.id)}
                    />
                    <span>{st.last_name} {st.first_name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending || !title.trim() || selectedStudents.length === 0}>
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
