import * as React from 'react'
import { Loading } from '@/components/loading'

import { cn } from '@/lib/utils'

export interface AppLoadingProps {
  logo?: React.ReactNode
  title?: React.ReactNode
  message?: string
  progress?: number
  fullscreen?: boolean
  className?: string
}

export function AppLoading({
  logo,
  title,
  message,
  progress,
  fullscreen = true,
  className,
}: AppLoadingProps) {
  const percent =
    progress !== undefined && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : undefined

  return (
    <div
      data-testid="app-loading"
      className={cn(
        'flex flex-col items-center justify-center gap-4 bg-background p-6 text-foreground',
        fullscreen && 'fixed inset-0 z-50',
        className,
      )}
    >
      {logo}
      {title && <h2 className="text-base font-semibold tracking-tight">{title}</h2>}
      {percent === 100 ? (
        <span role="status" className="text-sm text-muted-foreground">
          {message ?? '加载完成'}
        </span>
      ) : (
        <Loading text={message} />
      )}
      {percent !== undefined && (
        <span
          role="progressbar"
          aria-label={message ?? '加载进度'}
          aria-valuenow={percent}
          className="text-xs text-muted-foreground tabular-nums"
        >
          {percent}%
        </span>
      )}
    </div>
  )
}
