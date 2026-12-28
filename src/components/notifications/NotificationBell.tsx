import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Bell, CheckCheck, Settings2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationPreferences,
  useNotifications,
  useUnreadNotificationsCount,
  useUpdateNotificationPreferences,
  type NotificationCategory,
  type NotificationItem,
  type NotificationPreferences,
} from '@/features/notifications'

export function NotificationBell() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [category, setCategory] = useState<NotificationCategory | 'all'>('all')

  const { data: unreadCount = 0 } = useUnreadNotificationsCount()
  const listQuery = useNotifications(category, false, open)
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const prefsQuery = useNotificationPreferences(prefsOpen)
  const updatePrefs = useUpdateNotificationPreferences()

  const handleClickNotification = (item: NotificationItem) => {
    if (!item.read_at) {
      markRead.mutate(item.id)
    }
    if (item.data.action_url) {
      setOpen(false)
      navigate({ to: item.data.action_url as never })
    }
  }

  const togglePref = async (key: keyof NotificationPreferences, value: boolean) => {
    try {
      await updatePrefs.mutateAsync({ [key]: value })
      toast.success(t('notifications.prefsSaved', 'Preferences saved'))
    } catch {
      toast.error(t('common.error', 'Error'))
    }
  }

  const items = listQuery.data?.data ?? []

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="relative h-8 w-8 sm:h-9 sm:w-9"
            aria-label={t('notifications.title', 'Notifications')}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 sm:w-96 p-0">
          <div className="flex items-center justify-between border-b px-3 py-2.5">
            <span className="font-semibold text-sm">{t('notifications.title', 'Notifications')}</span>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => markAllRead.mutate()}
                  disabled={markAllRead.isPending}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {t('notifications.markAllRead', 'Mark all read')}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  setOpen(false)
                  setPrefsOpen(true)
                }}
                aria-label={t('notifications.preferences', 'Preferences')}
              >
                <Settings2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="border-b px-2 py-1.5">
            <Tabs value={category} onValueChange={(v) => setCategory(v as NotificationCategory | 'all')}>
              <TabsList className="grid grid-cols-5 h-7 w-full">
                <TabsTrigger value="all" className="text-[10px] px-1">{t('notifications.cats.all', 'All')}</TabsTrigger>
                <TabsTrigger value="attendance" className="text-[10px] px-1">{t('notifications.cats.attendance', 'Attend.')}</TabsTrigger>
                <TabsTrigger value="academic" className="text-[10px] px-1">{t('notifications.cats.academic', 'Acad.')}</TabsTrigger>
                <TabsTrigger value="administrative" className="text-[10px] px-1">{t('notifications.cats.administrative', 'Admin')}</TabsTrigger>
                <TabsTrigger value="tasks" className="text-[10px] px-1">{t('notifications.cats.tasks', 'Tasks')}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y">
            {listQuery.isLoading ? (
              <div className="p-3 space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                {t('notifications.empty', 'No notifications yet.')}
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleClickNotification(item)}
                  className={`w-full text-left p-3 hover:bg-muted/50 transition-colors flex items-start justify-between gap-2 ${
                    !item.read_at ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {!item.read_at && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                      <span className="text-xs font-semibold truncate">
                        {t(item.data.title_key, item.data.event_type)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t(item.data.body_key, item.data.params)}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70">{item.created_at.slice(0, 16).replace('T', ' ')}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {t(`notifications.cats.${item.data.category}`, item.data.category)}
                  </Badge>
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Notification Preferences Dialog */}
      <Dialog open={prefsOpen} onOpenChange={setPrefsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('notifications.prefsTitle', 'Notification Preferences')}</DialogTitle>
            <DialogDescription>{t('notifications.prefsDesc', 'Choose which notification categories you want to receive.')}</DialogDescription>
          </DialogHeader>
          {prefsQuery.isLoading || !prefsQuery.data ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="space-y-3 text-sm">
              {(
                [
                  ['in_app_enabled', t('notifications.prefs.inApp', 'In-app notifications')],
                  ['attendance', t('notifications.cats.attendance', 'Attendance')],
                  ['academic', t('notifications.cats.academic', 'Academic')],
                  ['administrative', t('notifications.cats.administrative', 'Administrative')],
                  ['tasks', t('notifications.cats.tasks', 'Tasks')],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label htmlFor={`pref-${key}`}>{label}</Label>
                  <Switch
                    id={`pref-${key}`}
                    checked={prefsQuery.data![key]}
                    onCheckedChange={(c) => togglePref(key, c)}
                  />
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
