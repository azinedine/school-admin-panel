import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useParentChild } from '@/hooks/use-parent-child'

export function ParentChildSelector() {
  const { t } = useTranslation()
  const { children, selected, selectChild } = useParentChild()

  if (children.length === 0) return null

  return (
    <div className="flex items-center gap-2">
      <Users className="h-4 w-4 text-muted-foreground hidden sm:block" />
      <Select value={selected?.id} onValueChange={(v) => selectChild(v)}>
        <SelectTrigger className="h-8 sm:h-9 w-44 sm:w-56 text-xs sm:text-sm" aria-label={t('parentPortal.selectChild', 'Select child')}>
          <SelectValue placeholder={t('parentPortal.selectChild', 'Select child')} />
        </SelectTrigger>
        <SelectContent>
          {children.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.last_name} {c.first_name} · {c.class.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
