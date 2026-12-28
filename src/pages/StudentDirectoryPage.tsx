import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, Search, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ContentPage } from '@/components/layout/content-page'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAcademicYear } from '@/hooks/use-academic-year'
import { useStudentDirectory } from '@/features/student-profile'
import { useAuthStore } from '@/store/auth-store'

export default function StudentDirectoryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { selected: selectedYear } = useAcademicYear()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useStudentDirectory({
    search: search.trim() || undefined,
    academic_year_id: selectedYear?.id,
    page,
    per_page: 25,
  })

  const basePath = user?.role === 'admin' || user?.role === 'manager' ? '/admin/students' : '/teacher/students'

  const openProfile = (studentId: string) => {
    navigate({ to: `${basePath}/$studentId` as never, params: { studentId } as never })
  }

  return (
    <ContentPage
      title={t('studentProfile.directory.title', 'Students')}
      description={t('studentProfile.directory.description', 'Browse students and open their 360° academic, attendance, and behavioral profile.')}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="h-4 w-4 absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="ltr:pl-9 rtl:pr-9"
              placeholder={t('studentProfile.directory.searchPlaceholder', 'Search by name or student number...')}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
          {data?.meta && (
            <div className="text-xs text-muted-foreground">
              {t('studentProfile.directory.total', { count: data.meta.total, defaultValue: '{{count}} student(s)' })}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertDescription>{t('studentProfile.directory.loadError', 'Could not load students.')}</AlertDescription>
          </Alert>
        ) : !data || data.data.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            {t('studentProfile.directory.empty', 'No students match your filters.')}
          </div>
        ) : (
          <>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('studentProfile.fields.studentNumber', 'Student #')}</TableHead>
                    <TableHead>{t('studentProfile.fields.fullName', 'Student')}</TableHead>
                    <TableHead>{t('studentProfile.fields.class', 'Class')}</TableHead>
                    <TableHead>{t('studentProfile.fields.academicYear', 'Academic year')}</TableHead>
                    <TableHead>{t('studentProfile.fields.teacher', 'Teacher')}</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((s) => (
                    <TableRow
                      key={s.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => openProfile(s.id)}
                    >
                      <TableCell className="text-muted-foreground">{s.student_number || '—'}</TableCell>
                      <TableCell className="font-medium">
                        <span className="inline-flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{s.last_name} {s.first_name}</span>
                          {s.special_case && <Badge variant="outline" className="text-[10px]">{s.special_case}</Badge>}
                        </span>
                      </TableCell>
                      <TableCell>
                        {s.class.name}
                        {s.class.grade_level ? <span className="text-muted-foreground"> · {s.class.grade_level}</span> : null}
                      </TableCell>
                      <TableCell>{s.academic_year}</TableCell>
                      <TableCell className="text-muted-foreground">{s.teacher || '—'}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" className="gap-1">
                          {t('studentProfile.directory.open', 'Profile')}
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {data.meta.last_page > 1 && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-muted-foreground">
                  {data.meta.current_page} / {data.meta.last_page}
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    {t('common.previous', 'Previous')}
                  </Button>
                  <Button size="sm" variant="outline" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)}>
                    {t('common.next', 'Next')}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ContentPage>
  )
}
