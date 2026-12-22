import * as React from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const tones = {
  neutral: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-400',
  danger: 'bg-destructive/10 text-red-700 dark:text-red-400',
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
}

export interface StatusConfig {
  label: string
  tone?: keyof typeof tones
}

export interface StatusBadgeProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  status: string | number
  mapping?: Readonly<Record<string, StatusConfig>>
  dot?: boolean
}

export function StatusBadge({
  status,
  mapping,
  dot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const config = mapping && Object.hasOwn(mapping, status) ? mapping[status] : undefined
  return (
    <Badge
      data-testid="status-badge"
      data-status={status}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[config?.tone ?? 'neutral'],
        className,
      )}
      {...props}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {config?.label ?? status}
    </Badge>
  )
}
