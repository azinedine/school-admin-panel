import { useState } from 'react'
import type { AxiosError } from 'axios'
import { Archive, ArchiveRestore, CheckCircle2, Lock, MoreHorizontal, Pencil, Plus, Repeat, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import { TransitionWizard } from '@/components/academic-year/TransitionWizard'
import { ContentPage } from '@/components/layout/content-page'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  useAcademicYearAction,
  useAcademicYears,
  useCreateAcademicYear,
  useDeleteAcademicYear,
  useUpdateAcademicYear,
  type AcademicYear,
  type AcademicYearAction,
} from '@/features/academic-years'

type Confirm = { year: AcademicYear; action: AcademicYearAction | 'delete' } | null

const apiMessage = (e: unknown, fallback: string) =>
  (e as AxiosError<{ message?: string; errors?: Record<string, string[]> }>).response?.data?.message ?? fallback

/** Suggest the standard Sept 1 -> Jul 31 dates from a name like 2026/2027. */
function suggestDates(name: string): { start: string; end: string } | null {
  const m = name.trim().match(/^(\d{4})\s*[-/]\s*(\d{4})$/)
  if (!m || Number(m[2]) !== Number(m[1]) + 1) return null
  return { start: `${m[1]}-09-01`, end: `${m[2]}-07-31` }
}

export default function AcademicYearsPage() {
  const { t } = useTranslation()
  const [showArchived, setShowArchived] = useState(false)
  const { data: years = [], isLoading } = useAcademicYears(showArchived)

  const createMutation = useCreateAcademicYear()
  const updateMutation = useUpdateAcademicYear()
  const actionMutation = useAcademicYearAction()
  const deleteMutation = useDeleteAcademicYear()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AcademicYear | null>(null)
  const [form, setForm] = useState({ name: '', start_date: '', end_date: '', activate: false })
  const [confirm, setConfirm] = useState<Confirm>(null)
  const [wizardOpen, setWizardOpen] = useState(false)

  const active = years.find((y) => y.is_active)
  const canCreate = true // authorization is enforced by the API; the route is admin-only

  const openCreate = () => {
    setEditing(null)
    const now = new Date()
    const start = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
    const name = `${start}/${start + 1}`
    const d = suggestDates(name)
    setForm({ name, start_date: d?.start ?? '', end_date: d?.end ?? '', activate: !active })
    setFormOpen(true)
  }

  const openEdit = (y: AcademicYear) => {
    setEditing(y)
    setForm({ name: y.name, start_date: y.start_date, end_date: y.end_date, activate: false })
    setFormOpen(true)
  }

  const onNameChange = (name: string) => {
    const d = !editing ? suggestDates(name) : null
    setForm((f) => ({ ...f, name, ...(d ? { start_date: d.start, end_date: d.end } : {}) }))
  }

  const submitForm = async () => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({
          id: editing.id,
          name: form.name,
          start_date: form.start_date,
          end_date: form.end_date,
        })
        toast.success(t('academicYears.messages.updated', 'Academic year updated'))
      } else {
        await createMutation.mutateAsync(form)
        toast.success(t('academicYears.messages.created', 'Academic year created'))
      }
      setFormOpen(false)
    } catch (e) {
      const err = e as AxiosError<{ errors?: Record<string, string[]> }>
      const first = err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0]
      toast.error(first ?? apiMessage(e, t('academicYears.messages.failed', 'Operation failed')))
    }
  }

  const runConfirmed = async () => {
    if (!confirm) return
    try {
      if (confirm.action === 'delete') {
        await deleteMutation.mutateAsync(confirm.year.id)
        toast.success(t('academicYears.messages.deleted', 'Academic year deleted'))
      } else {
        await actionMutation.mutateAsync({ id: confirm.year.id, action: confirm.action })
        toast.success(t(`academicYears.messages.${confirm.action}d`, 'Academic year updated'))
      }
    } catch (e) {
      toast.error(apiMessage(e, t('academicYears.messages.failed', 'Operation failed')))
    } finally {
      setConfirm(null)
    }
  }

  const confirmText = (c: NonNullable<Confirm>) => {
    const name = c.year.name
    switch (c.action) {
      case 'activate':
        return t('academicYears.confirm.activate', {
          defaultValue: 'Activate {{name}}? The currently active year (if any) will be closed and become read-only.',
          name,
        })
      case 'close':
        return t('academicYears.confirm.close', {
          defaultValue: 'Close {{name}}? Its grades, classes and students become read-only. Nothing is deleted.',
          name,
        })
      case 'archive':
        return t('academicYears.confirm.archive', {
          defaultValue: 'Archive {{name}}? It is hidden from the selector by default but all data is kept.',
          name,
        })
      case 'unarchive':
        return t('academicYears.confirm.unarchive', { defaultValue: 'Restore {{name}} as a closed year?', name })
      case 'delete':
        return t('academicYears.confirm.delete', {
          defaultValue: 'Delete {{name}}? This is only possible for years without any records.',
          name,
        })
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending

  return (
    <ContentPage
      title={t('academicYears.title', 'Academic years')}
      description={t('academicYears.description', 'Create, activate, close and archive academic years, and move students to the next year.')}
      headerActions={
        <>
          <Button size="sm" variant="outline" onClick={() => setWizardOpen(true)} disabled={years.length < 2}>
            <Repeat className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
            {t('academicYears.actions.transition', 'Year transition')}
          </Button>
          {canCreate && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
              {t('academicYears.actions.create', 'New academic year')}
            </Button>
          )}
        </>
      }
    >
      <div className="mb-4 flex items-center gap-2">
        <Checkbox id="show-archived" checked={showArchived} onCheckedChange={(c) => setShowArchived(!!c)} />
        <Label htmlFor="show-archived" className="text-sm">
          {t('academicYears.selector.showArchived', 'Show archived years')}
        </Label>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : years.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          {t('academicYears.empty', 'No academic year yet. Create the first one to get started.')}
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('academicYears.table.name', 'Academic year')}</TableHead>
                <TableHead>{t('academicYears.table.period', 'Period')}</TableHead>
                <TableHead>{t('academicYears.table.status', 'Status')}</TableHead>
                <TableHead className="text-center">{t('academicYears.table.classes', 'Classes')}</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {years.map((y) => (
                <TableRow key={y.id} className={y.is_active ? 'bg-green-50/60 dark:bg-green-950/20' : y.status === 'archived' ? 'opacity-60' : ''}>
                  <TableCell className="font-semibold">
                    <span className="flex items-center gap-2">
                      {y.name}
                      {y.is_locked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {y.start_date} → {y.end_date}
                  </TableCell>
                  <TableCell>
                    <AcademicYearStatusBadge status={y.status} />
                  </TableCell>
                  <TableCell className="text-center">{y.classes_count ?? 0}</TableCell>
                  <TableCell>
                    {y.can?.update && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={t('common.actions', 'Actions')}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {(y.status === 'draft' || y.status === 'closed') && (
                            <DropdownMenuItem onSelect={() => setConfirm({ year: y, action: 'activate' })}>
                              <CheckCircle2 className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                              {t('academicYears.actions.activate', 'Activate')}
                            </DropdownMenuItem>
                          )}
                          {y.status === 'active' && (
                            <DropdownMenuItem onSelect={() => setConfirm({ year: y, action: 'close' })}>
                              <Lock className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                              {t('academicYears.actions.close', 'Close')}
                            </DropdownMenuItem>
                          )}
                          {y.status === 'closed' && (
                            <DropdownMenuItem onSelect={() => setConfirm({ year: y, action: 'archive' })}>
                              <Archive className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                              {t('academicYears.actions.archive', 'Archive')}
                            </DropdownMenuItem>
                          )}
                          {y.status === 'archived' && (
                            <DropdownMenuItem onSelect={() => setConfirm({ year: y, action: 'unarchive' })}>
                              <ArchiveRestore className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                              {t('academicYears.actions.unarchive', 'Restore')}
                            </DropdownMenuItem>
                          )}
                          {!y.is_locked && (
                            <DropdownMenuItem onSelect={() => openEdit(y)}>
                              <Pencil className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                              {t('common.edit', 'Edit')}
                            </DropdownMenuItem>
                          )}
                          {!y.is_active && (y.classes_count ?? 0) === 0 && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onSelect={() => setConfirm({ year: y, action: 'delete' })}>
                                <Trash2 className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                                {t('common.delete', 'Delete')}
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / edit */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing
                ? t('academicYears.form.editTitle', 'Edit academic year')
                : t('academicYears.form.createTitle', 'New academic year')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ay-name">{t('academicYears.form.name', 'Name (e.g. 2026/2027)')}</Label>
              <Input
                id="ay-name"
                value={form.name}
                placeholder="2026/2027"
                disabled={!!editing && (editing.classes_count ?? 0) > 0}
                onChange={(e) => onNameChange(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="ay-start">{t('academicYears.form.start', 'Start date')}</Label>
                <Input id="ay-start" type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ay-end">{t('academicYears.form.end', 'End date')}</Label>
                <Input id="ay-end" type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
              </div>
            </div>
            {!editing && (
              <div className="flex items-center gap-2">
                <Checkbox id="ay-activate" checked={form.activate} onCheckedChange={(c) => setForm({ ...form, activate: !!c })} />
                <Label htmlFor="ay-activate">
                  {active
                    ? t('academicYears.form.activateReplace', 'Activate now (closes the current active year)')
                    : t('academicYears.form.activate', 'Activate now')}
                </Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button onClick={submitForm} disabled={saving || !form.name || !form.start_date || !form.end_date}>
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation of status changes */}
      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('academicYears.confirm.title', 'Please confirm')}</AlertDialogTitle>
            <AlertDialogDescription>{confirm && confirmText(confirm)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={runConfirmed}>{t('common.confirm', 'Confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <TransitionWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        years={years}
        defaultFromId={active?.id}
      />
    </ContentPage>
  )
}
