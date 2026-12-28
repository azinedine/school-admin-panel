import * as React from 'react'
import type { FieldError } from 'react-hook-form'
import { AlertCircle, Check, ChevronsUpDown, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface SearchableSelectOption {
  value: string
  label: string
  badge?: string
  keywords?: string[]
}

interface SearchableSelectFieldProps {
  label: string
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  helperText?: string
  loadingText?: string
  options: SearchableSelectOption[]
  value: string | undefined
  onChange: (value: string) => void
  error?: FieldError
  isError?: boolean
  errorText?: string
  onRetry?: () => void
  retryText?: string
  className?: string
  required?: boolean
  disabled?: boolean
  isLoading?: boolean
  searchValue?: string
  onSearchChange?: (value: string) => void
  hasMore?: boolean
  onLoadMore?: () => void
  loadMoreText?: string
}

export function SearchableSelectField({
  label,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  emptyText = 'No results found.',
  helperText,
  loadingText = 'Loading...',
  options,
  value,
  onChange,
  error,
  isError = false,
  errorText,
  onRetry,
  retryText = 'Retry',
  className,
  required = false,
  disabled = false,
  isLoading = false,
  searchValue,
  onSearchChange,
  hasMore = false,
  onLoadMore,
  loadMoreText = 'Load more',
}: SearchableSelectFieldProps) {
  const [open, setOpen] = React.useState(false)
  const selectedOption = options.find((opt) => opt.value === value)

  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className="text-sm">
        {label}
        {required && <span className="text-destructive ms-1">*</span>}
      </Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || isLoading}
            className={cn(
              'w-full justify-between font-normal h-10 px-3 bg-background/50 hover:bg-background/80',
              !selectedOption && 'text-muted-foreground',
              error && 'border-destructive focus-visible:ring-destructive'
            )}
          >
            <span className="truncate flex items-center gap-2">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                  <span>{loadingText}</span>
                </>
              ) : selectedOption ? (
                <>
                  {selectedOption.badge && (
                    <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      {selectedOption.badge}
                    </span>
                  )}
                  <span className="truncate">{selectedOption.label}</span>
                </>
              ) : (
                placeholder
              )}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50 ms-2" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[--radix-popover-trigger-width] min-w-[260px] p-0"
          align="start"
        >
          <Command shouldFilter={!onSearchChange}>
            <CommandInput
              placeholder={searchPlaceholder}
              value={searchValue}
              onValueChange={onSearchChange}
            />
            <CommandList className="max-h-[260px]">
              <CommandEmpty className="py-4 px-3 text-center text-sm text-muted-foreground">
                {emptyText}
              </CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const isSelected = option.value === value
                  return (
                    <CommandItem
                      key={option.value}
                      value={`${option.label} ${option.badge ?? ''} ${(option.keywords ?? []).join(' ')}`}
                      keywords={option.keywords}
                      onSelect={() => {
                        onChange(option.value)
                        setOpen(false)
                      }}
                      className="flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Check
                          className={cn(
                            'h-4 w-4 shrink-0',
                            isSelected ? 'opacity-100 text-primary' : 'opacity-0'
                          )}
                        />
                        <span className="truncate">{option.label}</span>
                      </div>
                      {option.badge && (
                        <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                          {option.badge}
                        </span>
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
              {hasMore && onLoadMore && (
                <div className="p-1.5 border-t">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
                    onClick={onLoadMore}
                  >
                    {loadMoreText}
                  </Button>
                </div>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {isError && (
        <div className="flex items-center justify-between gap-2 text-xs text-destructive">
          <span className="flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errorText}</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 underline hover:opacity-80 shrink-0"
            >
              <RefreshCw className="h-3 w-3" />
              {retryText}
            </button>
          )}
        </div>
      )}

      {!isError && error && (
        <p className="text-xs text-destructive">{error.message}</p>
      )}

      {!isError && !error && helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
    </div>
  )
}
