import { useEffect, useState } from 'react'
import type { AxiosError } from 'axios'
import { History, Loader2, Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { CompetencyLevelBadge } from './CompetencyLevelBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  useBulkEvaluateCompetency,
  useClassCompetencyEvaluations,
  useEvaluationAudits,
  type Competency,
  type CompetencyLevel,
} from '@/features/competencies'
import { useDirection } from '@/hooks/use-direction'

const LEVELS: CompetencyLevel[] = ['non_acquired', 'in_progress', 'acquired', 'mastered']

interface DraftState {
  level?: CompetencyLevel
  observation: string
}

export function EvaluationGridTab({
  classId,
  competency,
  term,
  isReadOnly,
}: {
  classId: string
  competency: Competency
  term: number
  isReadOnly: boolean
}) {
  const { t } = useTranslation()
  const { isRTL } = useDirection()

  const { data: rows = [], isLoading } = useClassCompetencyEvaluations(classId, competency.id, term)
  const bulkMutation = useBulkEvaluateCompetency(classId)

  const [drafts, setDrafts] = useState<Record<string, DraftState>>({})
  const [reason, setReason] = useState('')
  const [auditEvalId, setAuditEvalId] = useState<number | undefined>()
  const auditsQuery = useEvaluationAudits(auditEvalId)

  useEffect(() => {
    const next: Record<string, DraftState> = {}
    for (const r of rows) {
      next[r.student_id] = {
        level: r.evaluation?.level,
        observation: r.evaluation?.observation ?? '',
      }
    }
    setDrafts(next)
  }, [rows])

  const setLevelAll = (level: CompetencyLevel) => {
    setDrafts((prev) => {
      const copy = { ...prev }
      for (const r of rows) {
        copy[r.student_id] = { ...(copy[r.student_id] ?? { observation: '' }), level }
      }
      return copy
    })
  }

  const handleSaveBulk = async () => {
    const items = rows
      .filter((r) => drafts[r.student_id]?.level)
      .map((r) => ({
        grade_student_id: r.student_id,
        level: drafts[r.student_id].level as CompetencyLevel,
        observation: drafts[r.student_id].observation.trim() || null,
      }))

    if (items.length === 0) {
      toast.error(t('competencies.evaluate.selectAtLeastOne', 'Select a level for at least one student.'))
      return
    }

    try {
      await bulkMutation.mutateAsync({
        competency_id: competency.id,
        term,
        reason: reason.trim() || undefined,
        evaluations: items,
      })
      toast.success(t('competencies.evaluate.saved', 'Evaluations saved'))
      setReason('')
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  return (
    <div className="space-y-4">
      {/* Competency Details (Objectives & Criteria) */}
      {(competency.objectives?.length || competency.criteria?.length) ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {competency.code ? `${competency.code} · ` : ''}
              {isRTL && competency.title_ar ? competency.title_ar : competency.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 text-xs">
            {competency.objectives && competency.objectives.length > 0 && (
              <div>
                <span className="font-medium text-muted-foreground">{t('competencies.framework.objectives', 'Objectives')}:</span>
                <ul className="mt-1 space-y-0.5">
                  {competency.objectives.map((o) => (
                    <li key={o.id}>• {isRTL && o.title_ar ? o.title_ar : o.title}</li>
                  ))}
                </ul>
              </div>
            )}
            {competency.criteria && competency.criteria.length > 0 && (
              <div>
                <span className="font-medium text-muted-foreground">{t('competencies.framework.criteria', 'Assessment Criteria')}:</span>
                <ul className="mt-1 space-y-0.5">
                  {competency.criteria.map((c) => (
                    <li key={c.id}>✓ {isRTL && c.title_ar ? c.title_ar : c.title}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">{t('competencies.evaluate.gridTitle', 'Student Competency Evaluation')}</CardTitle>
            <CardDescription>{t('competencies.evaluate.gridDesc', 'Evaluate multiple students and save in bulk. Edits are recorded in the audit trail.')}</CardDescription>
          </div>
          {!isReadOnly && rows.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Select onValueChange={(v) => setLevelAll(v as CompetencyLevel)}>
                <SelectTrigger className="h-8 w-44 text-xs">
                  <SelectValue placeholder={t('competencies.evaluate.setAll', 'Set all students...')} />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>{t(`competencies.levels.${l}`, l)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                className="h-8 w-48 text-xs"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t('competencies.evaluate.reasonPlaceholder', 'Edit reason (optional)')}
              />
              <Button size="sm" onClick={handleSaveBulk} disabled={bulkMutation.isPending}>
                {bulkMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin ltr:mr-1 rtl:ml-1" /> : <Save className="h-4 w-4 ltr:mr-1 rtl:ml-1" />}
                {t('competencies.evaluate.saveBulk', 'Save All')}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('competencies.evaluate.noStudents', 'No students in this class.')}</p>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('studentProfile.fields.studentNumber', '#')}</TableHead>
                    <TableHead>{t('studentProfile.fields.fullName', 'Student')}</TableHead>
                    <TableHead className="w-52">{t('competencies.evaluate.level', 'Acquisition Level')}</TableHead>
                    <TableHead>{t('competencies.evaluate.observation', 'Observation')}</TableHead>
                    <TableHead className="w-24 text-right">{t('competencies.evaluate.history', 'Audit')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => {
                    const draft = drafts[r.student_id] ?? { observation: '' }
                    return (
                      <TableRow key={r.student_id}>
                        <TableCell className="text-muted-foreground">{r.student_number || '—'}</TableCell>
                        <TableCell className="font-medium">{r.last_name} {r.first_name}</TableCell>
                        <TableCell>
                          <Select
                            disabled={isReadOnly}
                            value={draft.level}
                            onValueChange={(v) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [r.student_id]: { ...draft, level: v as CompetencyLevel },
                              }))
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue placeholder={t('common.select', 'Select level')} />
                            </SelectTrigger>
                            <SelectContent>
                              {LEVELS.map((l) => (
                                <SelectItem key={l} value={l}>
                                  <CompetencyLevelBadge level={l} />
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            disabled={isReadOnly}
                            className="h-8 text-xs"
                            value={draft.observation}
                            placeholder={t('competencies.evaluate.obsPlaceholder', 'Individual observation...')}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [r.student_id]: { ...draft, observation: e.target.value },
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          {r.evaluation && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 text-xs"
                              onClick={() => setAuditEvalId(r.evaluation!.id)}
                            >
                              <History className="h-3.5 w-3.5" />
                              <Badge variant="outline" className="text-[10px]">{r.evaluation.audits_count}</Badge>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Trail Dialog */}
      <Dialog open={!!auditEvalId} onOpenChange={(o) => !o && setAuditEvalId(undefined)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('competencies.evaluate.auditTitle', 'Evaluation Audit Trail')}</DialogTitle>
          </DialogHeader>
          {auditsQuery.isLoading ? (
            <Skeleton className="h-28 w-full" />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(auditsQuery.data ?? []).map((a) => (
                <div key={a.id} className="rounded-md border p-2.5 text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {a.previous_level ? <CompetencyLevelBadge level={a.previous_level} /> : <span>—</span>}
                      <span>→</span>
                      <CompetencyLevelBadge level={a.new_level} />
                    </div>
                    <span className="text-muted-foreground">{a.changed_at.slice(0, 16).replace('T', ' ')}</span>
                  </div>
                  {a.reason && <p className="text-muted-foreground">{t('competencies.evaluate.reason', 'Reason')}: {a.reason}</p>}
                  {a.new_observation && <p className="italic">"{a.new_observation}"</p>}
                  {a.changed_by && <p className="text-muted-foreground">{a.changed_by}</p>}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
