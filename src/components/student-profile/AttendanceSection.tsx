import { useMemo, useState } from 'react'
import type { AxiosError } from 'axios'
import { CheckCircle2, Clock, Plus, ShieldAlert, Trash2 } from 'lucide-react'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  useCreateAttendanceRecord,
  useDeleteAttendanceRecord,
  useUpdateAttendanceRecord,
  type StudentAttendanceRecord,
  type StudentProfileAttendance,
} from '@/features/student-profile'

export function AttendanceSection({ studentId, data }: { studentId: string; data: StudentProfileAttendance }) {
  const { t } = useTranslation()
  const createMutation = useCreateAttendanceRecord(studentId)
  const updateMutation = useUpdateAttendanceRecord(studentId)
  const deleteMutation = useDeleteAttendanceRecord(studentId)

  const [typeFilter, setTypeFilter] = useState<'all' | 'absence' | 'tardiness'>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [newRec, setNewRec] = useState({
    term: '1',
    date: new Date().toISOString().slice(0, 10),
    time: '08:30',
    type: 'absence' as 'absence' | 'tardiness',
  })

  const [justifyTarget, setJustifyTarget] = useState<StudentAttendanceRecord | null>(null)
  const [reason, setReason] = useState('')

  const filtered = useMemo(
    () => data.records.filter((r) => typeFilter === 'all' || r.type === typeFilter),
    [data.records, typeFilter]
  )

  const canEdit = data.permissions.can_edit_attendance

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync({
        term: Number(newRec.term) as 1 | 2 | 3,
        date: newRec.date,
        time: newRec.time || null,
        type: newRec.type,
      })
      toast.success(t('studentProfile.attendance.created', 'Attendance record saved'))
      setAddOpen(false)
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handleToggleJustify = async (rec: StudentAttendanceRecord) => {
    if (rec.justified) {
      try {
        await updateMutation.mutateAsync({ recordId: rec.id, justified: false, justification_reason: null })
        toast.success(t('studentProfile.attendance.updated', 'Updated'))
      } catch {
        toast.error(t('common.error', 'Error'))
      }
    } else {
      setJustifyTarget(rec)
      setReason('')
    }
  }

  const submitJustify = async () => {
    if (!justifyTarget) return
    try {
      await updateMutation.mutateAsync({
        recordId: justifyTarget.id,
        justified: true,
        justification_reason: reason.trim() || null,
      })
      toast.success(t('studentProfile.attendance.updated', 'Updated'))
      setJustifyTarget(null)
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success(t('studentProfile.attendance.deleted', 'Record deleted'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title={t('studentProfile.attendance.totalAbsences', 'Total Absences')} value={data.summary.absences} />
        <SummaryCard title={t('studentProfile.attendance.justifiedAbsences', 'Justified Absences')} value={data.summary.justified_absences} tone="green" />
        <SummaryCard title={t('studentProfile.attendance.unjustifiedAbsences', 'Unjustified Absences')} value={data.summary.unjustified_absences} tone="red" />
        <SummaryCard title={t('studentProfile.attendance.totalLate', 'Late Arrivals')} value={data.summary.tardiness} tone="amber" />
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              {t('studentProfile.attendance.historyTitle', 'Attendance History')}
            </CardTitle>
            <CardDescription>{t('studentProfile.attendance.historyDesc', 'All recorded absences and late arrivals across academic years')}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}>
              <SelectTrigger className="w-36 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common.all', 'All')}</SelectItem>
                <SelectItem value="absence">{t('studentProfile.attendance.absence', 'Absence')}</SelectItem>
                <SelectItem value="tardiness">{t('studentProfile.attendance.tardiness', 'Late arrival')}</SelectItem>
              </SelectContent>
            </Select>
            {canEdit && (
              <Button size="sm" onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                {t('studentProfile.attendance.addRecord', 'Record')}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t('studentProfile.attendance.empty', 'No attendance records found.')}
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('studentProfile.fields.date', 'Date')}</TableHead>
                    <TableHead>{t('studentProfile.fields.academicYear', 'Academic year')}</TableHead>
                    <TableHead>{t('studentProfile.academics.term', 'Term')}</TableHead>
                    <TableHead>{t('studentProfile.fields.type', 'Type')}</TableHead>
                    <TableHead>{t('studentProfile.attendance.status', 'Status')}</TableHead>
                    <TableHead>{t('studentProfile.attendance.reason', 'Reason')}</TableHead>
                    {canEdit && <TableHead className="w-28" />}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((rec) => (
                    <TableRow key={rec.id}>
                      <TableCell className="font-medium">
                        {rec.date} {rec.time ? <span className="text-xs text-muted-foreground">{rec.time}</span> : null}
                      </TableCell>
                      <TableCell>{rec.academic_year || '—'}</TableCell>
                      <TableCell>{t(`pages.grades.term${rec.term}`, `Term ${rec.term}`)}</TableCell>
                      <TableCell>
                        <Badge variant={rec.type === 'absence' ? 'destructive' : 'secondary'}>
                          {rec.type === 'absence'
                            ? t('studentProfile.attendance.absence', 'Absence')
                            : t('studentProfile.attendance.tardiness', 'Late arrival')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {rec.type === 'absence' ? (
                          rec.justified ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t('studentProfile.attendance.justified', 'Justified')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {t('studentProfile.attendance.unjustified', 'Unjustified')}
                            </span>
                          )
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{rec.justification_reason || '—'}</TableCell>
                      {canEdit && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {rec.type === 'absence' && (
                              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleToggleJustify(rec)}>
                                {rec.justified
                                  ? t('studentProfile.attendance.markUnjustified', 'Unjustify')
                                  : t('studentProfile.attendance.markJustified', 'Justify')}
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive"
                              onClick={() => handleDelete(rec.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('studentProfile.attendance.addTitle', 'Record Attendance Event')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.type', 'Type')}</Label>
                <Select value={newRec.type} onValueChange={(v) => setNewRec({ ...newRec, type: v as 'absence' | 'tardiness' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="absence">{t('studentProfile.attendance.absence', 'Absence')}</SelectItem>
                    <SelectItem value="tardiness">{t('studentProfile.attendance.tardiness', 'Late arrival')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t('studentProfile.academics.term', 'Term')}</Label>
                <Select value={newRec.term} onValueChange={(v) => setNewRec({ ...newRec, term: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">{t('pages.grades.term1', 'Term 1')}</SelectItem>
                    <SelectItem value="2">{t('pages.grades.term2', 'Term 2')}</SelectItem>
                    <SelectItem value="3">{t('pages.grades.term3', 'Term 3')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.date', 'Date')}</Label>
                <Input type="date" value={newRec.date} onChange={(e) => setNewRec({ ...newRec, date: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.time', 'Time')}</Label>
                <Input type="time" value={newRec.time} onChange={(e) => setNewRec({ ...newRec, time: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>{t('common.save', 'Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!justifyTarget} onOpenChange={(o) => !o && setJustifyTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('studentProfile.attendance.justifyTitle', 'Justify Absence')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>{t('studentProfile.attendance.reason', 'Reason')}</Label>
            <Input
              value={reason}
              placeholder={t('studentProfile.attendance.reasonPlaceholder', 'e.g. Medical certificate')}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setJustifyTarget(null)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={submitJustify} disabled={updateMutation.isPending}>{t('common.confirm', 'Confirm')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SummaryCard({ title, value, tone }: { title: string; value: number; tone?: 'green' | 'red' | 'amber' }) {
  const color =
    tone === 'green'
      ? 'text-green-600 dark:text-green-400'
      : tone === 'red'
        ? 'text-red-600 dark:text-red-400'
        : tone === 'amber'
          ? 'text-amber-600 dark:text-amber-400'
          : ''
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
      </CardContent>
    </Card>
  )
}
