import * as React from 'react'
import { Minus, TrendingDown, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface StatisticCardProps {
  title: React.ReactNode
  value: React.ReactNode
  icon?: React.ReactNode
  /** Percentage points, e.g. 12.5 displays as +12.5%. */
  change?: number
  comparison?: React.ReactNode
  lowerIsBetter?: boolean
  className?: string
}

export function StatisticCard({
  title,
  value,
  icon,
  change,
  comparison,
  lowerIsBetter = false,
  className,
}: StatisticCardProps) {
  const Trend = !change ? Minus : change > 0 ? TrendingUp : TrendingDown
  const positive = change !== undefined && (lowerIsBetter ? change < 0 : change > 0)

  return (
    <dl
      data-testid="statistic-card"
      className={cn('min-w-0 rounded-lg border bg-background p-4 shadow-xs', className)}
    >
      <dt className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        {title}
        {icon && (
          <span aria-hidden className="[&_svg]:size-4">
            {icon}
          </span>
        )}
      </dt>
      <dd className="mt-2 text-2xl font-semibold tracking-tight wrap-anywhere tabular-nums">
        {value}
      </dd>
      {(change !== undefined || comparison != null) && (
        <dd className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {change !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium tabular-nums',
                change === 0
                  ? 'bg-muted'
                  : positive
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
              )}
            >
              <Trend aria-hidden className="size-3.5" />
              {change > 0 && '+'}
              {change}%
            </span>
          )}
          {comparison}
        </dd>
      )}
    </dl>
  )
}
