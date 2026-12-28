import { Check, Download, Printer, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ContentPage } from '@/components/layout/content-page'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { downloadParentChildReport } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'

export default function ParentChildrenPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { children, selected, selectChild, isLoading } = useParentChild()

  const handleDownload = async (id: string, name: string) => {
    try {
      await downloadParentChildReport(id, name)
      toast.success(t('parentPortal.children.reportDownloaded', 'Report downloaded'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  return (
    <ContentPage
      title={t('nav.children', 'My Children')}
      description={t('parentPortal.children.description', 'Select a child to monitor, view school details, or download their report.')}
      rtl={isRTL}
      headerActions={
        <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
          <Printer className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
          {t('studentProfile.documents.printReport', 'Print')}
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : children.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          {t('parentPortal.noChildrenLinked', 'No children are linked to your account yet. Please contact your school administration.')}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2" dir={isRTL ? 'rtl' : 'ltr'}>
          {children.map((child) => {
            const isSelected = selected?.id === child.id
            const fullName = `${child.last_name} ${child.first_name}`
            return (
              <Card key={child.id} className={isSelected ? 'border-primary ring-1 ring-primary' : ''}>
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-4 w-4" />
                      <span>{fullName}</span>
                      {isSelected && (
                        <Badge className="gap-1 text-[10px]">
                          <Check className="h-3 w-3" /> {t('parentPortal.children.selected', 'Selected')}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {child.institution?.name || '—'} · {child.class.name} ({child.academic_year.name})
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{child.relationship}</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">{t('studentProfile.fields.studentNumber', 'Student #')}: </span>
                      <span className="font-medium">{child.student_number || '—'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t('studentProfile.fields.teacher', 'Teacher')}: </span>
                      <span className="font-medium">{child.teacher?.name || '—'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 print:hidden">
                    {!isSelected && (
                      <Button size="sm" onClick={() => selectChild(child.id)}>
                        {t('parentPortal.children.select', 'Monitor Child')}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => handleDownload(child.id, fullName)}>
                      <Download className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                      {t('parentPortal.children.downloadReport', 'Download Report')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </ContentPage>
  )
}
