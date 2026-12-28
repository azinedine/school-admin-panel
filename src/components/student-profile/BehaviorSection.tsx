import { useState } from 'react'
import type { AxiosError } from 'axios'
import { AlertTriangle, CheckCircle2, FileWarning, Lock, Plus, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateStudentNote,
  useDeleteStudentNote,
  type StudentNote,
  type StudentNoteCategory,
  type StudentProfileBehavior,
} from '@/features/student-profile'

export function BehaviorSection({ studentId, data }: { studentId: string; data: StudentProfileBehavior }) {
  const { t } = useTranslation()
  const createNoteMutation = useCreateStudentNote(studentId)
  const deleteNoteMutation = useDeleteStudentNote(studentId)

  const [addOpen, setAddOpen] = useState(false)
  const [category, setCategory] = useState<StudentNoteCategory>('positive')
  const [content, setContent] = useState('')
  const [notedOn, setNotedOn] = useState(new Date().toISOString().slice(0, 10))

  const canManage = data.permissions.can_manage_records
  const canViewAdmin = data.permissions.can_view_administrative_notes

  const openAdd = (cat: StudentNoteCategory) => {
    setCategory(cat)
    setContent('')
    setNotedOn(new Date().toISOString().slice(0, 10))
    setAddOpen(true)
  }

  const handleSave = async () => {
    if (!content.trim()) return
    try {
      await createNoteMutation.mutateAsync({ category, content: content.trim(), noted_on: notedOn })
      toast.success(t('studentProfile.behavior.noteSaved', 'Note saved'))
      setAddOpen(false)
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteNoteMutation.mutateAsync(id)
      toast.success(t('studentProfile.behavior.noteDeleted', 'Note deleted'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  return (
    <div className="space-y-4">
      {/* Positive & Negative Observations */}
      <div className="grid gap-4 md:grid-cols-2">
        <NotesCard
          title={t('studentProfile.behavior.positiveTitle', 'Positive Observations')}
          icon={<ThumbsUp className="h-4 w-4 text-green-600" />}
          notes={data.positive_notes}
          emptyText={t('studentProfile.behavior.noPositive', 'No positive observations yet.')}
          canAdd={canManage}
          canDelete={canManage}
          onAdd={() => openAdd('positive')}
          onDelete={handleDelete}
        />
        <NotesCard
          title={t('studentProfile.behavior.negativeTitle', 'Negative Observations')}
          icon={<ThumbsDown className="h-4 w-4 text-amber-600" />}
          notes={data.negative_notes}
          emptyText={t('studentProfile.behavior.noNegative', 'No negative observations yet.')}
          canAdd={canManage}
          canDelete={canManage}
          onAdd={() => openAdd('negative')}
          onDelete={handleDelete}
        />
      </div>

      {/* Restricted Administrative Notes */}
      {canViewAdmin && data.administrative_notes !== null && (
        <NotesCard
          title={t('studentProfile.behavior.adminTitle', 'Administrative Notes (Staff Only)')}
          description={t('studentProfile.behavior.adminDesc', 'Visible only to institution administrators and managers; hidden from teachers.')}
          icon={<Lock className="h-4 w-4 text-primary" />}
          notes={data.administrative_notes}
          emptyText={t('studentProfile.behavior.noAdminNotes', 'No administrative notes recorded.')}
          canAdd={canViewAdmin}
          canDelete={canViewAdmin}
          onAdd={() => openAdd('administrative')}
          onDelete={handleDelete}
        />
      )}

      {/* Disciplinary Reports & Sanctions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileWarning className="h-4 w-4 text-destructive" />
            {t('studentProfile.behavior.reportsTitle', 'Disciplinary Records & Sanctions')}
          </CardTitle>
          <CardDescription>{t('studentProfile.behavior.reportsDesc', 'Formal incident reports and applied sanctions')}</CardDescription>
        </CardHeader>
        <CardContent>
          {data.disciplinary_reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('studentProfile.behavior.noReports', 'No disciplinary reports recorded.')}</p>
          ) : (
            <div className="space-y-3">
              {data.disciplinary_reports.map((rep) => (
                <div key={rep.id} className="rounded-md border p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium text-sm">
                      #{rep.report_number} · {rep.report_date}
                      {rep.teacher ? <span className="text-muted-foreground font-normal"> · {rep.teacher}</span> : null}
                    </div>
                    <Badge variant="outline">{rep.status}</Badge>
                  </div>
                  <p className="text-sm">{rep.incident_description}</p>
                  {(rep.sanctions.length > 0 || rep.other_sanction) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {rep.sanctions.map((s) => (
                        <Badge key={s} variant="destructive" className="text-xs">{s}</Badge>
                      ))}
                      {rep.other_sanction && <Badge variant="destructive" className="text-xs">{rep.other_sanction}</Badge>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Pedagogical Follow-up */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            {t('studentProfile.behavior.followUpTitle', 'Pedagogical Follow-up')}
          </CardTitle>
          <CardDescription>
            {t('studentProfile.behavior.followUpStats', {
              reviewed: data.follow_up.weeks_reviewed,
              issues: data.follow_up.weeks_with_issues,
              open: data.follow_up.open_alerts,
              defaultValue: '{{reviewed}} weeks reviewed · {{issues}} with issues · {{open}} open alert(s)',
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.follow_up.issues.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('studentProfile.behavior.noIssues', 'No pedagogical follow-up issues.')}</p>
          ) : (
            <div className="space-y-2">
              {data.follow_up.issues.map((issue) => (
                <div key={issue.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2.5 text-sm">
                  <div>
                    <div className="font-medium">
                      {issue.week_start_date} (W{issue.week_number}, {issue.year}) · <Badge variant="secondary">{issue.observation_type}</Badge>
                    </div>
                    {issue.observation_notes && <p className="text-xs text-muted-foreground mt-1">{issue.observation_notes}</p>}
                  </div>
                  {issue.alert_resolved ? (
                    <span className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('studentProfile.behavior.resolved', 'Resolved')}
                    </span>
                  ) : (
                    <Badge variant="destructive">{t('studentProfile.behavior.openAlert', 'Open')}</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Note Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('studentProfile.behavior.addNoteTitle', 'Add Observation / Note')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.category', 'Category')}</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as StudentNoteCategory)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">{t('studentProfile.behavior.catPositive', 'Positive')}</SelectItem>
                    <SelectItem value="negative">{t('studentProfile.behavior.catNegative', 'Negative')}</SelectItem>
                    {canViewAdmin && (
                      <SelectItem value="administrative">{t('studentProfile.behavior.catAdmin', 'Administrative')}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.date', 'Date')}</Label>
                <Input type="date" value={notedOn} onChange={(e) => setNotedOn(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('studentProfile.behavior.contentLabel', 'Observation')}</Label>
              <Textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleSave} disabled={createNoteMutation.isPending || !content.trim()}>
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function NotesCard({
  title,
  description,
  icon,
  notes,
  emptyText,
  canAdd,
  canDelete,
  onAdd,
  onDelete,
}: {
  title: string
  description?: string
  icon: React.ReactNode
  notes: StudentNote[]
  emptyText: string
  canAdd: boolean
  canDelete: boolean
  onAdd: () => void
  onDelete: (id: number) => void
}) {
  const { t } = useTranslation()
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            {icon}
            {title}
          </CardTitle>
          {description && <CardDescription className="mt-1">{description}</CardDescription>}
        </div>
        {canAdd && (
          <Button size="sm" variant="outline" onClick={onAdd}>
            <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
            {t('common.add', 'Add')}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-2 rounded-md border p-2.5 text-sm">
                <div className="space-y-1">
                  <p>{n.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {n.noted_on} {n.author?.name ? `· ${n.author.name}` : ''} {n.academic_year ? `· ${n.academic_year}` : ''}
                  </p>
                </div>
                {canDelete && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive shrink-0" onClick={() => onDelete(n.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
