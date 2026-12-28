import { useState } from 'react'
import type { AxiosError } from 'axios'
import { ArrowLeftRight, Download, FileText, GraduationCap, Printer, Trash2, Upload } from 'lucide-react'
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
import { AcademicYearStatusBadge } from '@/components/academic-year/AcademicYearStatusBadge'
import {
  downloadStudentDocument,
  useDeleteStudentDocument,
  useUploadStudentDocument,
  type StudentDocumentType,
  type StudentProfileDocuments,
} from '@/features/student-profile'

const DOC_TYPES: StudentDocumentType[] = ['certificate', 'identity', 'medical', 'transfer', 'other']

export function DocumentsSection({
  studentId,
  data,
  onPrintReport,
}: {
  studentId: string
  data: StudentProfileDocuments
  onPrintReport: () => void
}) {
  const { t } = useTranslation()
  const uploadMutation = useUploadStudentDocument(studentId)
  const deleteMutation = useDeleteStudentDocument(studentId)

  const [uploadOpen, setUploadOpen] = useState(false)
  const [docType, setDocType] = useState<StudentDocumentType>('certificate')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)

  const canManage = data.permissions.can_manage_records

  const handleUpload = async () => {
    if (!file || !title.trim()) return
    try {
      await uploadMutation.mutateAsync({ type: docType, title: title.trim(), file })
      toast.success(t('studentProfile.documents.uploaded', 'Document uploaded'))
      setUploadOpen(false)
      setTitle('')
      setFile(null)
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success(t('studentProfile.documents.deleted', 'Document deleted'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      {/* Printable Report Banner */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">{t('studentProfile.documents.reportTitle', 'Printable Student Report')}</CardTitle>
            <CardDescription>
              {t('studentProfile.documents.reportDesc', 'Generate a clean printable summary of identity, enrollment, grades, and attendance.')}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onPrintReport}>
            <Printer className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
            {t('studentProfile.documents.printReport', 'Print Student Report')}
          </Button>
        </CardHeader>
      </Card>

      {/* Uploaded Documents */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              {t('studentProfile.documents.filesTitle', 'Student Documents')}
            </CardTitle>
            <CardDescription>{t('studentProfile.documents.filesDesc', 'Certificates, identity, medical and transfer files (PDF/JPG/PNG, max 5MB)')}</CardDescription>
          </div>
          {canManage && (
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
              {t('studentProfile.documents.upload', 'Upload')}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {data.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('studentProfile.documents.noDocs', 'No documents uploaded yet.')}</p>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('studentProfile.documents.docTitle', 'Title')}</TableHead>
                    <TableHead>{t('studentProfile.fields.type', 'Type')}</TableHead>
                    <TableHead>{t('studentProfile.documents.file', 'File')}</TableHead>
                    <TableHead>{t('studentProfile.documents.size', 'Size')}</TableHead>
                    <TableHead>{t('studentProfile.fields.date', 'Date')}</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{t(`studentProfile.documents.types.${doc.type}`, doc.type)}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{doc.original_name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatBytes(doc.size)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{doc.created_at.slice(0, 10)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => downloadStudentDocument(doc).catch(() => toast.error(t('common.error', 'Error')))}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive"
                              onClick={() => handleDelete(doc.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enrollment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <GraduationCap className="h-4 w-4" />
            {t('studentProfile.documents.enrollmentHistoryTitle', 'Enrollment History')}
          </CardTitle>
          <CardDescription>{t('studentProfile.documents.enrollmentHistoryDesc', 'Progression across academic years')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('studentProfile.fields.academicYear', 'Academic year')}</TableHead>
                  <TableHead>{t('studentProfile.fields.class', 'Class')}</TableHead>
                  <TableHead>{t('studentProfile.fields.teacher', 'Teacher')}</TableHead>
                  <TableHead>{t('studentProfile.fields.enrolledOn', 'Enrolled on')}</TableHead>
                  <TableHead>{t('studentProfile.documents.outcome', 'Outcome')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.enrollment_history.map((item) => (
                  <TableRow key={item.enrollment_id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        {item.academic_year.name}
                        {item.academic_year.status && <AcademicYearStatusBadge status={item.academic_year.status} />}
                      </span>
                    </TableCell>
                    <TableCell>
                      {item.class.name}
                      {item.class.grade_level ? ` (${item.class.grade_level})` : ''}
                    </TableCell>
                    <TableCell>{item.teacher || '—'}</TableCell>
                    <TableCell>{item.enrolled_on || '—'}</TableCell>
                    <TableCell>
                      {item.outcome ? (
                        <Badge variant="secondary">{t(`studentProfile.outcomes.${item.outcome}`, item.outcome)}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t('studentProfile.outcomes.ongoing', 'Ongoing / Not transitioned')}</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Transfer Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ArrowLeftRight className="h-4 w-4" />
            {t('studentProfile.documents.transfersTitle', 'Class Transfer Records')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.transfers.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('studentProfile.documents.noTransfers', 'No class transfers recorded.')}</p>
          ) : (
            <div className="space-y-2">
              {data.transfers.map((tr) => (
                <div key={tr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2.5 text-sm">
                  <span>
                    <strong>{tr.from_class || '—'}</strong> → <strong>{tr.to_class || '—'}</strong>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tr.date.slice(0, 10)} {tr.performed_by ? `· ${tr.performed_by}` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('studentProfile.documents.uploadTitle', 'Upload Student Document')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>{t('studentProfile.fields.type', 'Type')}</Label>
              <Select value={docType} onValueChange={(v) => setDocType(v as StudentDocumentType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((tp) => (
                    <SelectItem key={tp} value={tp}>{t(`studentProfile.documents.types.${tp}`, tp)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{t('studentProfile.documents.docTitle', 'Title')}</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. School Enrollment Certificate" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('studentProfile.documents.file', 'File')}</Label>
              <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button onClick={handleUpload} disabled={uploadMutation.isPending || !file || !title.trim()}>
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
