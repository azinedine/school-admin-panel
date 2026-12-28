import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, ShieldCheck, AlertTriangle, Database, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  exportInstitutionsDataset,
  useInstitutionDataQuality,
} from '@/hooks/use-institutions'
import { toast } from 'sonner'

export function InstitutionDataQualityCard() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  const { data, isLoading } = useInstitutionDataQuality()
  const [showCoverage, setShowCoverage] = useState(false)
  const [exporting, setExporting] = useState(false)

  if (isLoading || !data) {
    return null
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const payload = await exportInstitutionsDataset()
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `algeria-institutions-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('common.exported', 'Exported successfully'))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setExporting(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3 flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <Database className="h-4 w-4" />
            {t('pages.institutions.dataQualityTitle', 'Institution Data Quality & Coverage')}
          </CardTitle>
          <CardDescription>
            {data.attribution}
            {data.last_sync?.synced_at && (
              <> · {t('pages.institutions.lastSync', 'Last sync')}: {new Date(data.last_sync.synced_at).toLocaleString()}</>
            )}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowCoverage((v) => !v)}
          >
            {showCoverage ? <ChevronUp className="h-4 w-4 me-1" /> : <ChevronDown className="h-4 w-4 me-1" />}
            {t('pages.institutions.coverageByWilaya', 'Coverage')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={exporting}
            onClick={handleExport}
          >
            <Download className="h-4 w-4 me-1" />
            {t('common.export', 'Export')}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">{t('common.total', 'Total')}</div>
            <div className="text-xl font-bold">{data.summary.total_institutions}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">{t('auth.register.institutionTypes.middle', 'Middle (CEM)')}</div>
            <div className="text-xl font-bold">{data.summary.middle_count}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">{t('auth.register.institutionTypes.secondary', 'Secondary (Lycée)')}</div>
            <div className="text-xl font-bold">{data.summary.secondary_count}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
              {t('pages.institutions.unverified', 'Unverified')}
            </div>
            <div className="text-xl font-bold">{data.summary.unverified_count}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              {t('pages.institutions.duplicates', 'Duplicates')}
            </div>
            <div className="text-xl font-bold">{data.summary.duplicate_groups_count}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">{t('pages.institutions.unmatchedSync', 'Unmatched (Sync)')}</div>
            <div className="text-xl font-bold">{data.last_sync?.unmatched_count ?? 0}</div>
          </div>
        </div>

        {showCoverage && (
          <div className="max-h-60 overflow-y-auto rounded-lg border p-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {data.by_wilaya.map((w) => (
                <div key={w.id} className="flex items-center justify-between border-b pb-1">
                  <span className="truncate">
                    <span className="font-mono text-muted-foreground me-1">{w.code}</span>
                    {isRTL ? w.name_ar || w.name : w.name}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge variant="outline" className="text-[10px]">CEM {w.middle_count}</Badge>
                    <Badge variant="outline" className="text-[10px]">Lycée {w.secondary_count}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
