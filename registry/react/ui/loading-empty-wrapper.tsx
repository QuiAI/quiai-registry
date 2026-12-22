'use client'

import type { ReactNode } from 'react'
import { CircleAlert, Inbox, RotateCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { cn } from '@/lib/utils'

export interface LoadingEmptyWrapperProps {
  children?: ReactNode
  loading?: boolean
  loadingText?: string
  empty?: boolean
  emptyText?: string
  error?: string | Error | null
  network?: boolean
  networkErrorText?: string
  onRetry?: () => void
  className?: string
}

export function LoadingEmptyWrapper({
  children,
  loading = false,
  loadingText,
  empty = false,
  emptyText = '暂无数据',
  error,
  network = true,
  networkErrorText = '网络不可用',
  onRetry,
  className,
}: LoadingEmptyWrapperProps) {
  const state = loading ? 'loading' : !network || error ? 'error' : empty ? 'empty' : 'ready'
  const errorText = !network
    ? networkErrorText
    : error instanceof Error
      ? error.message || '加载失败'
      : error
  const Icon = state === 'error' ? CircleAlert : Inbox

  return (
    <div
      data-testid="loading-empty-wrapper"
      data-state={state}
      className={cn('relative', className)}
    >
      <div hidden={state !== 'ready'}>{children}</div>
      {loading && <Loading text={loadingText} className="min-h-32 px-4 py-6" />}
      {(state === 'error' || state === 'empty') && (
        <div className="flex min-h-32 flex-col items-center justify-center gap-2 px-4 py-6 text-center text-sm text-muted-foreground">
          <Icon aria-hidden className={cn('size-5', state === 'error' && 'text-destructive')} />
          <span role={state === 'error' ? 'alert' : 'status'} className="wrap-anywhere">
            {errorText || emptyText}
          </span>
          {state === 'error' && onRetry && (
            <Button type="button" size="sm" variant="outline" className="mt-1" onClick={onRetry}>
              <RotateCw aria-hidden />
              重试
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
