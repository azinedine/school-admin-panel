import { useState } from 'react'
import type { AxiosError } from 'axios'
import { Lock, MessageSquare, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ContentPage } from '@/components/layout/content-page'
import { ParentChildSelector } from '@/components/parent/ParentChildSelector'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useParentMessages, useSendParentMessage } from '@/features/parent-portal'
import { useDirection } from '@/hooks/use-direction'
import { useParentChild } from '@/hooks/use-parent-child'

export default function ParentMessagesPage() {
  const { t } = useTranslation()
  const { isRTL } = useDirection()
  const { selected } = useParentChild()
  const { data, isLoading } = useParentMessages()
  const sendMutation = useSendParentMessage()

  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) return
    try {
      await sendMutation.mutateAsync({
        subject: subject.trim(),
        body: body.trim(),
        grade_student_id: selected?.id ?? null,
      })
      toast.success(t('parentPortal.messages.sent', 'Message sent'))
      setSubject('')
      setBody('')
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      toast.error(err.response?.data?.message ?? t('common.error', 'Error'))
    }
  }

  return (
    <ContentPage
      title={t('nav.messages', 'Messages')}
      description={t('parentPortal.messages.description', 'Communicate with your institution when enabled by school policy.')}
      rtl={isRTL}
      headerActions={<ParentChildSelector />}
    >
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : !data ? null : (
        <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
          {!data.messaging_enabled ? (
            <Alert>
              <Lock className="h-4 w-4" />
              <AlertDescription>
                {t('parentPortal.messages.disabledByPolicy', 'Messaging is currently disabled by your institution policy.')}
              </AlertDescription>
            </Alert>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('parentPortal.messages.newTitle', 'Send a Message')}</CardTitle>
                {selected && (
                  <CardDescription>
                    {t('parentPortal.messages.regarding', { name: `${selected.last_name} ${selected.first_name}`, defaultValue: 'Regarding: {{name}}' })}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label>{t('parentPortal.messages.subject', 'Subject')}</Label>
                  <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t('parentPortal.messages.body', 'Message')}</Label>
                  <Textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
                </div>
                <Button onClick={handleSend} disabled={sendMutation.isPending || !subject.trim() || !body.trim()}>
                  <Send className="h-4 w-4 ltr:mr-1 rtl:ml-1" />
                  {t('parentPortal.messages.send', 'Send')}
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="h-4 w-4" />
                {t('parentPortal.messages.historyTitle', 'Message History')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.messages.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('parentPortal.messages.empty', 'No messages yet.')}</p>
              ) : (
                <div className="space-y-3">
                  {data.messages.map((m) => (
                    <div key={m.id} className="rounded-md border p-3 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sm">{m.subject}</span>
                        <div className="flex items-center gap-2">
                          {m.student && <Badge variant="outline" className="text-[10px]">{m.student.name}</Badge>}
                          <span className="text-xs text-muted-foreground">{m.created_at.slice(0, 10)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{m.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </ContentPage>
  )
}
