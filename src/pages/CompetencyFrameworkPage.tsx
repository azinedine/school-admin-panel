import { useState } from 'react'
import type { AxiosError } from 'axios'
import { BookOpen, CheckSquare, Plus, Target, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ContentPage } from '@/components/layout/content-page'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  useAddCriterion,
  useAddObjective,
  useCreateCompetency,
  useCreateLearningDomain,
  useDeleteCompetency,
  useDeleteCriterion,
  useDeleteLearningDomain,
  useDeleteObjective,
  useLearningDomains,
} from '@/features/competencies'
import { useLevels, useSubjects } from '@/hooks/use-subjects'
import { useDirection } from '@/hooks/use-direction'

export default function CompetencyFrameworkPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { data: subjects = [] } = useSubjects()
  const { data: levels = [] } = useLevels()

  const [filterSubject, setFilterSubject] = useState<string>('all')
  const [filterLevel, setFilterLevel] = useState<string>('all')

  const { data: domains = [], isLoading } = useLearningDomains({
    subject_id: filterSubject !== 'all' ? Number(filterSubject) : undefined,
    level_id: filterLevel !== 'all' ? Number(filterLevel) : undefined,
  })

  const createDomain = useCreateLearningDomain()
  const deleteDomain = useDeleteLearningDomain()
  const createComp = useCreateCompetency()
  const deleteComp = useDeleteCompetency()
  const addObjective = useAddObjective()
  const deleteObjective = useDeleteObjective()
  const addCriterion = useAddCriterion()
  const deleteCriterion = useDeleteCriterion()

  const [domainOpen, setDomainOpen] = useState(false)
  const [domainForm, setDomainForm] = useState({ subject_id: '', level_id: '', name: '', name_ar: '', description: '' })

  const [compDomainId, setCompDomainId] = useState<number | null>(null)
  const [compForm, setCompForm] = useState({ code: '', title: '', title_ar: '', description: '' })

  const [subItem, setSubItem] = useState<{ kind: 'objective' | 'criterion'; compId: number } | null>(null)
  const [subTitle, setSubTitle] = useState('')
  const [subTitleAr, setSubTitleAr] = useState('')

  const handleCreateDomain = async () => {
    try {
      await createDomain.mutateAsync({
        subject_id: Number(domainForm.subject_id),
        level_id: Number(domainForm.level_id),
        name: domainForm.name.trim(),
        name_ar: domainForm.name_ar.trim() || undefined,
        description: domainForm.description.trim() || undefined,
      })
      toast.success(t('competencies.framework.domainCreated', 'Learning domain created'))
      setDomainOpen(false)
      setDomainForm({ subject_id: '', level_id: '', name: '', name_ar: '', description: '' })
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handleCreateComp = async () => {
    if (!compDomainId) return
    try {
      await createComp.mutateAsync({
        learning_domain_id: compDomainId,
        code: compForm.code.trim() || undefined,
        title: compForm.title.trim(),
        title_ar: compForm.title_ar.trim() || undefined,
        description: compForm.description.trim() || undefined,
      })
      toast.success(t('competencies.framework.compCreated', 'Competency created'))
      setCompDomainId(null)
      setCompForm({ code: '', title: '', title_ar: '', description: '' })
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handleAddSubItem = async () => {
    if (!subItem || !subTitle.trim()) return
    try {
      if (subItem.kind === 'objective') {
        await addObjective.mutateAsync({ competencyId: subItem.compId, title: subTitle.trim(), title_ar: subTitleAr.trim() || undefined })
      } else {
        await addCriterion.mutateAsync({ competencyId: subItem.compId, title: subTitle.trim(), title_ar: subTitleAr.trim() || undefined })
      }
      toast.success(t('common.save', 'Saved'))
      setSubItem(null)
      setSubTitle('')
      setSubTitleAr('')
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  return (
    <ContentPage
      title={t('competencies.framework.title', 'Competency Curriculum')}
      description={t('competencies.framework.description', 'Configure learning domains, competencies, objectives, and assessment criteria by subject and level.')}
      rtl={isRTL}
      headerActions={
        <Button size="sm" onClick={() => setDomainOpen(true)}>
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
          {t('competencies.framework.newDomain', 'New Learning Domain')}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-52"><SelectValue placeholder={t('studentProfile.fields.subject', 'Subject')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all', 'All subjects')}</SelectItem>
              {subjects.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>{isRTL && s.name_ar ? s.name_ar : s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-44"><SelectValue placeholder={t('competencies.framework.level', 'Level')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all', 'All levels')}</SelectItem>
              {levels.map((l) => (
                <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : domains.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            {t('competencies.framework.empty', 'No learning domains configured yet. Add one to start building your curriculum.')}
          </div>
        ) : (
          <div className="space-y-4">
            {domains.map((domain) => (
              <Card key={domain.id}>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>{isRTL && domain.name_ar ? domain.name_ar : domain.name}</span>
                      {domain.subject && <Badge variant="secondary">{isRTL && domain.subject.name_ar ? domain.subject.name_ar : domain.subject.name}</Badge>}
                      {domain.level && <Badge variant="outline">{domain.level.name}</Badge>}
                    </CardTitle>
                    {domain.description && <CardDescription className="mt-1">{domain.description}</CardDescription>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setCompDomainId(domain.id)}>
                      <Plus className="h-3.5 w-3.5 ltr:mr-1 rtl:ml-1" />
                      {t('competencies.framework.addCompetency', 'Competency')}
                    </Button>
                    {domain.institution_id !== null && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteDomain.mutate(domain.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(!domain.competencies || domain.competencies.length === 0) ? (
                    <p className="text-sm text-muted-foreground">{t('competencies.framework.noCompetencies', 'No competencies in this domain yet.')}</p>
                  ) : (
                    domain.competencies.map((comp) => (
                      <div key={comp.id} className="rounded-md border p-3 space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-sm flex items-center gap-2">
                              {comp.code && <Badge variant="outline" className="text-[11px]">{comp.code}</Badge>}
                              <span>{isRTL && comp.title_ar ? comp.title_ar : comp.title}</span>
                            </div>
                            {comp.description && <p className="text-xs text-muted-foreground mt-1">{comp.description}</p>}
                          </div>
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSubItem({ kind: 'objective', compId: comp.id })}>
                              <Target className="h-3.5 w-3.5 ltr:mr-1 rtl:ml-1" />
                              + {t('competencies.framework.objective', 'Objective')}
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSubItem({ kind: 'criterion', compId: comp.id })}>
                              <CheckSquare className="h-3.5 w-3.5 ltr:mr-1 rtl:ml-1" />
                              + {t('competencies.framework.criterion', 'Criterion')}
                            </Button>
                            {domain.institution_id !== null && (
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteComp.mutate(comp.id)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2 text-xs">
                          <div className="rounded bg-muted/40 p-2 space-y-1">
                            <div className="font-medium text-muted-foreground">{t('competencies.framework.objectives', 'Learning Objectives')}</div>
                            {(!comp.objectives || comp.objectives.length === 0) ? (
                              <p className="text-muted-foreground/70">—</p>
                            ) : (
                              comp.objectives.map((o) => (
                                <div key={o.id} className="flex items-center justify-between gap-2">
                                  <span>• {isRTL && o.title_ar ? o.title_ar : o.title}</span>
                                  {domain.institution_id !== null && (
                                    <button className="text-destructive hover:underline" onClick={() => deleteObjective.mutate(o.id)}>×</button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>

                          <div className="rounded bg-muted/40 p-2 space-y-1">
                            <div className="font-medium text-muted-foreground">{t('competencies.framework.criteria', 'Assessment Criteria')}</div>
                            {(!comp.criteria || comp.criteria.length === 0) ? (
                              <p className="text-muted-foreground/70">—</p>
                            ) : (
                              comp.criteria.map((c) => (
                                <div key={c.id} className="flex items-center justify-between gap-2">
                                  <span>✓ {isRTL && c.title_ar ? c.title_ar : c.title}</span>
                                  {domain.institution_id !== null && (
                                    <button className="text-destructive hover:underline" onClick={() => deleteCriterion.mutate(c.id)}>×</button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Learning Domain Dialog */}
      <Dialog open={domainOpen} onOpenChange={setDomainOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('competencies.framework.newDomain', 'New Learning Domain')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t('studentProfile.fields.subject', 'Subject')}</Label>
                <Select value={domainForm.subject_id} onValueChange={(v) => setDomainForm({ ...domainForm, subject_id: v })}>
                  <SelectTrigger><SelectValue placeholder={t('common.select', 'Select')} /></SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>{isRTL && s.name_ar ? s.name_ar : s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t('competencies.framework.level', 'Level')}</Label>
                <Select value={domainForm.level_id} onValueChange={(v) => setDomainForm({ ...domainForm, level_id: v })}>
                  <SelectTrigger><SelectValue placeholder={t('common.select', 'Select')} /></SelectTrigger>
                  <SelectContent>
                    {levels.map((l) => (
                      <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.nameFrEn', 'Name (FR/EN)')}</Label>
              <Input value={domainForm.name} onChange={(e) => setDomainForm({ ...domainForm, name: e.target.value })} placeholder="e.g. Geometry / Activités géométriques" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.nameAr', 'Name (Arabic)')}</Label>
              <Input dir="rtl" value={domainForm.name_ar} onChange={(e) => setDomainForm({ ...domainForm, name_ar: e.target.value })} placeholder="مثال: الأنشطة الهندسية" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('common.description', 'Description')}</Label>
              <Textarea rows={2} value={domainForm.description} onChange={(e) => setDomainForm({ ...domainForm, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDomainOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button
              onClick={handleCreateDomain}
              disabled={createDomain.isPending || !domainForm.subject_id || !domainForm.level_id || !domainForm.name.trim()}
            >
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Competency Dialog */}
      <Dialog open={!!compDomainId} onOpenChange={(o) => !o && setCompDomainId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('competencies.framework.addCompetency', 'Add Competency')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.code', 'Code (optional)')}</Label>
              <Input value={compForm.code} onChange={(e) => setCompForm({ ...compForm, code: e.target.value })} placeholder="e.g. 1AM-G1" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.titleFrEn', 'Title (FR/EN)')}</Label>
              <Input value={compForm.title} onChange={(e) => setCompForm({ ...compForm, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.titleAr', 'Title (Arabic)')}</Label>
              <Input dir="rtl" value={compForm.title_ar} onChange={(e) => setCompForm({ ...compForm, title_ar: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>{t('common.description', 'Description')}</Label>
              <Textarea rows={2} value={compForm.description} onChange={(e) => setCompForm({ ...compForm, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompDomainId(null)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleCreateComp} disabled={createComp.isPending || !compForm.title.trim()}>
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Objective / Criterion Dialog */}
      <Dialog open={!!subItem} onOpenChange={(o) => !o && setSubItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {subItem?.kind === 'objective'
                ? t('competencies.framework.addObjective', 'Add Learning Objective')
                : t('competencies.framework.addCriterion', 'Add Assessment Criterion')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.titleFrEn', 'Title (FR/EN)')}</Label>
              <Input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>{t('competencies.framework.titleAr', 'Title (Arabic)')}</Label>
              <Input dir="rtl" value={subTitleAr} onChange={(e) => setSubTitleAr(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubItem(null)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleAddSubItem} disabled={!subTitle.trim()}>{t('common.save', 'Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ContentPage>
  )
}
