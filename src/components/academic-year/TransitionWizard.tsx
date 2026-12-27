import { useEffect, useMemo, useState } from 'react'
import type { AxiosError } from 'axios'
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useExecuteTransition,
  useTransitionPreview,
  type AcademicYear,
  type ExecuteTransitionRequest,
  type TransitionAction,
  type TransitionPreview,
  type TransitionResult,
} from '@/features/academic-years'
import { AcademicYearStatusBadge } from './AcademicYearStatusBadge'

type Step = 'select' | 'review' | 'confirm' | 'done'

interface ClassConfig {
  action: TransitionAction
  promoteName: string
  promoteLevel: string
  repeatName: string
  repeatLevel: string
  overrides: Record<string, TransitionAction>
}

const ACTIONS: TransitionAction[] = ['promote', 'repeat', 'graduate', 'leave']
const ACTION_DEFAULTS: Record<TransitionAction, string> = {
  promote: 'Promote',
  repeat: 'Repeat year',
  graduate: 'Graduate',
  leave: 'Left school',
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  years: AcademicYear[]
  /** Preselected source year */
  defaultFromId?: number
}

function buildConfigs(preview: TransitionPreview): Record<string, ClassConfig> {
  const out: Record<string, ClassConfig> = {}
  for (const c of preview.classes) {
    out[c.id] = {
      action: c.default_action,
      // Final-level classes have no next level: leave empty so the user must choose a target explicitly.
      promoteName: c.promote_target?.name ?? '',
      promoteLevel: c.promote_target?.grade_level ?? '',
      repeatName: c.repeat_target.name ?? c.name,
      repeatLevel: c.repeat_target.grade_level ?? c.grade_level ?? '',
      overrides: {},
    }
  }
  return out
}

export function TransitionWizard({ open, onOpenChange, years, defaultFromId }: Props) {
  const { t } = useTranslation()
  const executeMutation = useExecuteTransition()

  const sources = useMemo(() => years.filter((y) => y.status === 'active' || y.status === 'closed'), [years])
  const [step, setStep] = useState<Step>('select')
  const [fromId, setFromId] = useState<number | undefined>(defaultFromId)
  const [toId, setToId] = useState<number | undefined>()
  const [configs, setConfigs] = useState<Record<string, ClassConfig>>({})
  const [activateTarget, setActivateTarget] = useState(false)
  const [closeSource, setCloseSource] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [result, setResult] = useState<TransitionResult | null>(null)

  const from = years.find((y) => y.id === fromId)
  const targets = useMemo(
    () =>
      from
        ? years.filter(
            (y) => (y.status === 'draft' || y.status === 'active') && y.start_date > from.start_date && y.id !== from.id
          )
        : [],
    [years, from]
  )
  const to = years.find((y) => y.id === toId)
  const canManageYears = !!from?.can?.update

  // Reset every time the dialog is (re)opened
  useEffect(() => {
    if (open) {
      setStep('select')
      setFromId(defaultFromId ?? sources.find((y) => y.is_active)?.id ?? sources[0]?.id)
      setToId(undefined)
      setConfigs({})
      setActivateTarget(false)
      setCloseSource(false)
      setConfirmed(false)
      setResult(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const previewQuery = useTransitionPreview(
    step !== 'select' ? fromId : undefined,
    step !== 'select' ? toId : undefined
  )
  const preview = previewQuery.data

  useEffect(() => {
    if (preview) setConfigs(buildConfigs(preview))
  }, [preview])

  const actionLabel = (a: TransitionAction) => t(`academicYears.transition.actions.${a}`, ACTION_DEFAULTS[a])

  // ---- Derived counts for the confirmation screen
  const counts = useMemo(() => {
    const c = { promote: 0, repeat: 0, graduate: 0, leave: 0, carried: 0 }
    if (!preview) return c
    for (const cls of preview.classes) {
      const cfg = configs[cls.id]
      if (!cfg) continue
      for (const s of cls.students) {
        if (s.already_transitioned) {
          c.carried++
          continue
        }
        c[cfg.overrides[s.id] ?? cfg.action]++
      }
    }
    return c
  }, [preview, configs])
  const exceptionsCount = useMemo(
    () => Object.values(configs).reduce((n, c) => n + Object.keys(c.overrides).length, 0),
    [configs]
  )
  const toProcess = counts.promote + counts.repeat + counts.graduate + counts.leave

  const updateConfig = (classId: string, patch: Partial<ClassConfig>) =>
    setConfigs((prev) => ({ ...prev, [classId]: { ...prev[classId], ...patch } }))

  const setOverride = (classId: string, studentId: string, action: TransitionAction) =>
    setConfigs((prev) => {
      const cfg = prev[classId]
      const overrides = { ...cfg.overrides }
      if (action === cfg.action) delete overrides[studentId]
      else overrides[studentId] = action
      return { ...prev, [classId]: { ...cfg, overrides } }
    })

  const submit = async () => {
    if (!preview || !fromId || !toId) return
    const payload: ExecuteTransitionRequest = {
      to_year_id: toId,
      confirm: true,
      activate_target: canManageYears && activateTarget,
      close_source: canManageYears && closeSource,
      classes: preview.classes
        .filter((c) => c.students.some((s) => !s.already_transitioned))
        .map((c) => {
          const cfg = configs[c.id]
          return {
            class_id: c.id,
            default_action: cfg.action,
            promote_target: { name: cfg.promoteName.trim() || null, grade_level: cfg.promoteLevel.trim() || null },
            repeat_target: { name: cfg.repeatName.trim() || null, grade_level: cfg.repeatLevel.trim() || null },
            exceptions: Object.entries(cfg.overrides).map(([student_id, action]) => ({ student_id, action })),
          }
        }),
    }
    try {
      const res = await executeMutation.mutateAsync({ fromId, payload })
      setResult(res)
      setStep('done')
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('academicYears.transition.failed', 'The transition failed. Nothing was changed.'))
    }
  }

  const busy = executeMutation.isPending

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('academicYears.transition.title', 'Academic year transition')}</DialogTitle>
          <DialogDescription>
            {t(
              'academicYears.transition.description',
              'Carry students over to the next academic year. Records of the previous year are never modified or deleted.'
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {/* ---------------- Step 1: select years ---------------- */}
          {step === 'select' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
                <div className="space-y-2">
                  <Label>{t('academicYears.transition.from', 'From (source year)')}</Label>
                  <Select
                    value={fromId ? String(fromId) : undefined}
                    onValueChange={(v) => {
                      setFromId(Number(v))
                      setToId(undefined)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('academicYears.transition.pick', 'Select a year')} />
                    </SelectTrigger>
                    <SelectContent>
                      {sources.map((y) => (
                        <SelectItem key={y.id} value={String(y.id)}>
                          {y.name} ({t(`academicYears.status.${y.status}`, y.status)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <ArrowRight className="hidden sm:block h-5 w-5 mb-2.5 text-muted-foreground rtl:rotate-180" />
                <div className="space-y-2">
                  <Label>{t('academicYears.transition.to', 'To (target year)')}</Label>
                  <Select value={toId ? String(toId) : undefined} onValueChange={(v) => setToId(Number(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('academicYears.transition.pick', 'Select a year')} />
                    </SelectTrigger>
                    <SelectContent>
                      {targets.map((y) => (
                        <SelectItem key={y.id} value={String(y.id)}>
                          {y.name} ({t(`academicYears.status.${y.status}`, y.status)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {from && targets.length === 0 && (
                <Alert>
                  <AlertDescription>
                    {t(
                      'academicYears.transition.noTarget',
                      'No later draft year exists. Create the next academic year first.'
                    )}
                  </AlertDescription>
                </Alert>
              )}
              {sources.length === 0 && (
                <Alert>
                  <AlertDescription>
                    {t('academicYears.transition.noSource', 'There is no active or closed academic year to transition from.')}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* ---------------- Step 2: review ---------------- */}
          {step === 'review' && (
            <>
              {previewQuery.isLoading && (
                <div className="space-y-3">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              )}
              {previewQuery.isError && (
                <Alert variant="destructive">
                  <AlertDescription>
                    {(previewQuery.error as AxiosError<{ message?: string }>).response?.data?.message ??
                      t('academicYears.transition.previewFailed', 'Could not load the preview.')}
                  </AlertDescription>
                </Alert>
              )}
              {preview && preview.classes.length === 0 && (
                <Alert>
                  <AlertDescription>
                    {t('academicYears.transition.noClasses', 'The source year has no classes in your scope.')}
                  </AlertDescription>
                </Alert>
              )}
              {preview?.classes.map((cls) => {
                const cfg = configs[cls.id]
                if (!cfg) return null
                const pending = cls.students.filter((s) => !s.already_transitioned)
                return (
                  <div key={cls.id} className="rounded-lg border">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 p-3">
                      <div>
                        <div className="font-semibold">
                          {cls.name}{' '}
                          {cls.grade_level && <span className="text-muted-foreground font-normal">· {cls.grade_level}</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {cls.teacher.name} · {t('academicYears.transition.studentsCount', { defaultValue: '{{count}} students', count: cls.students.length })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">{t('academicYears.transition.defaultAction', 'Everyone')}</Label>
                        <Select
                          value={cfg.action}
                          onValueChange={(v) => updateConfig(cls.id, { action: v as TransitionAction, overrides: {} })}
                          disabled={pending.length === 0}
                        >
                          <SelectTrigger className="h-8 w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ACTIONS.map((a) => (
                              <SelectItem key={a} value={a}>
                                {actionLabel(a)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {!cls.level_recognized && (
                      <div className="flex items-center gap-2 px-3 pt-3 text-xs text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {t(
                          'academicYears.transition.levelUnknown',
                          'The level of this class is not recognised (e.g. 4AP). Check the target class below.'
                        )}
                      </div>
                    )}

                    {pending.length > 0 && (
                      <div className="grid gap-3 p-3 sm:grid-cols-2">
                        <TargetEditor
                          label={t('academicYears.transition.promotedTo', 'Promoted students go to')}
                          name={cfg.promoteName}
                          level={cfg.promoteLevel}
                          onName={(v) => updateConfig(cls.id, { promoteName: v })}
                          onLevel={(v) => updateConfig(cls.id, { promoteLevel: v })}
                        />
                        <TargetEditor
                          label={t('academicYears.transition.repeatersTo', 'Repeaters go to')}
                          name={cfg.repeatName}
                          level={cfg.repeatLevel}
                          onName={(v) => updateConfig(cls.id, { repeatName: v })}
                          onLevel={(v) => updateConfig(cls.id, { repeatLevel: v })}
                        />
                      </div>
                    )}

                    <div className="divide-y border-t">
                      {cls.students.map((s) => {
                        const value = cfg.overrides[s.id] ?? cfg.action
                        return (
                          <div key={s.id} className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm">
                            <span className="min-w-0 truncate">
                              {s.last_name} {s.first_name}
                              {s.student_number && <span className="text-muted-foreground"> · {s.student_number}</span>}
                            </span>
                            {s.already_transitioned ? (
                              <Badge variant="secondary" className="text-[10px]">
                                {t('academicYears.transition.alreadyCarried', 'Already carried over')}
                              </Badge>
                            ) : (
                              <div className="flex items-center gap-2">
                                {cfg.overrides[s.id] && (
                                  <Badge variant="outline" className="text-[10px]">
                                    {t('academicYears.transition.exception', 'Exception')}
                                  </Badge>
                                )}
                                <Select value={value} onValueChange={(v) => setOverride(cls.id, s.id, v as TransitionAction)}>
                                  <SelectTrigger className="h-7 w-36 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {ACTIONS.map((a) => (
                                      <SelectItem key={a} value={a}>
                                        {actionLabel(a)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </>
          )}

          {/* ---------------- Step 3: confirm ---------------- */}
          {step === 'confirm' && from && to && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3 text-lg font-semibold">
                {from.name} <ArrowRight className="h-5 w-5 rtl:rotate-180" /> {to.name}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label={actionLabel('promote')} value={counts.promote} />
                <Stat label={actionLabel('repeat')} value={counts.repeat} />
                <Stat label={actionLabel('graduate')} value={counts.graduate} />
                <Stat label={actionLabel('leave')} value={counts.leave} />
              </div>
              <p className="text-sm text-muted-foreground">
                {t('academicYears.transition.summaryLine', {
                  defaultValue: '{{exceptions}} individual exception(s). {{carried}} student(s) were already carried over and will be skipped.',
                  exceptions: exceptionsCount,
                  carried: counts.carried,
                })}
              </p>

              {canManageYears && (
                <div className="space-y-3 rounded-lg border p-3">
                  <div className="flex items-start gap-2">
                    <Checkbox id="activate-target" checked={activateTarget} onCheckedChange={(c) => setActivateTarget(!!c)} />
                    <Label htmlFor="activate-target" className="leading-snug">
                      {t('academicYears.transition.activateTarget', { defaultValue: 'Make {{name}} the active academic year', name: to.name })}
                    </Label>
                  </div>
                  {!activateTarget && from.is_active && (
                    <div className="flex items-start gap-2">
                      <Checkbox id="close-source" checked={closeSource} onCheckedChange={(c) => setCloseSource(!!c)} />
                      <Label htmlFor="close-source" className="leading-snug">
                        {t('academicYears.transition.closeSource', { defaultValue: 'Close {{name}} (read-only)', name: from.name })}
                      </Label>
                    </div>
                  )}
                  {(activateTarget || closeSource) && (
                    <Alert>
                      <AlertDescription>
                        {t(
                          'academicYears.transition.lockWarning',
                          'The previous year becomes read-only: grades, students and classes can no longer be edited there (they remain fully visible).'
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3">
                <Checkbox id="confirm-transition" checked={confirmed} onCheckedChange={(c) => setConfirmed(!!c)} />
                <Label htmlFor="confirm-transition" className="leading-snug">
                  {t(
                    'academicYears.transition.confirmLabel',
                    'I have reviewed the list and want to create the enrollments for the new academic year. The previous year\u2019s records stay untouched.'
                  )}
                </Label>
              </div>
            </div>
          )}

          {/* ---------------- Step 4: done ---------------- */}
          {step === 'done' && result && (
            <div className="space-y-4 text-center py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
              <div className="text-lg font-semibold">{t('academicYears.transition.done', 'Transition completed')}</div>
              {result.summary && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-left">
                  <Stat label={actionLabel('promote')} value={result.summary.promoted} />
                  <Stat label={actionLabel('repeat')} value={result.summary.repeated} />
                  <Stat label={actionLabel('graduate')} value={result.summary.graduated} />
                  <Stat label={actionLabel('leave')} value={result.summary.left} />
                  <Stat label={t('academicYears.transition.skipped', 'Skipped')} value={result.summary.skipped} />
                </div>
              )}
              {result.summary && result.summary.skipped > 0 && (
                <p className="text-sm text-muted-foreground">
                  {t('academicYears.transition.skippedHint', 'Skipped students were already carried over or have a duplicate student number in the target class.')}
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:justify-between border-t pt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {from && <AcademicYearStatusBadge status={from.status} />}
            {from && to && step !== 'select' && (
              <>
                <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                <AcademicYearStatusBadge status={to.status} />
              </>
            )}
          </div>
          <div className="flex gap-2">
            {step === 'select' && (
              <>
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  {t('common.cancel', 'Cancel')}
                </Button>
                <Button disabled={!fromId || !toId} onClick={() => setStep('review')}>
                  {t('academicYears.transition.preview', 'Preview students')}
                </Button>
              </>
            )}
            {step === 'review' && (
              <>
                <Button variant="outline" onClick={() => setStep('select')}>
                  {t('common.back', 'Back')}
                </Button>
                <Button disabled={!preview || toProcess === 0} onClick={() => setStep('confirm')}>
                  {t('academicYears.transition.continue', 'Continue')}
                </Button>
              </>
            )}
            {step === 'confirm' && (
              <>
                <Button variant="outline" disabled={busy} onClick={() => setStep('review')}>
                  {t('common.back', 'Back')}
                </Button>
                <Button disabled={!confirmed || busy} onClick={submit}>
                  {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('academicYears.transition.execute', 'Run transition')}
                </Button>
              </>
            )}
            {step === 'done' && <Button onClick={() => onOpenChange(false)}>{t('common.close', 'Close')}</Button>}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

function TargetEditor({
  label,
  name,
  level,
  disabled,
  onName,
  onLevel,
}: {
  label: string
  name: string
  level: string
  disabled?: boolean
  onName: (v: string) => void
  onLevel: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex gap-2">
        <Input className="h-8" value={name} disabled={disabled} onChange={(e) => onName(e.target.value)} />
        <Input className="h-8 w-24" value={level} disabled={disabled} onChange={(e) => onLevel(e.target.value)} />
      </div>
    </div>
  )
}
