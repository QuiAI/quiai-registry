'use client'

import * as React from 'react'
import { Maximize, Minimize } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface FullscreenButtonProps {
  className?: string
  disabled?: boolean
  onError?: (error: unknown) => void
}

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}

function getFullscreenState() {
  if (document.fullscreenElement) return 'active'
  return document.fullscreenEnabled ? 'available' : 'unsupported'
}

export function FullscreenButton({ className, disabled, onError }: FullscreenButtonProps) {
  const state = React.useSyncExternalStore(
    subscribe,
    getFullscreenState,
    () => 'unsupported' as const,
  )
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const active = state === 'active'
  const label = active ? '退出全屏' : state === 'available' ? '进入全屏' : '当前环境不支持全屏'
  const Icon = active ? Minimize : Maximize

  async function toggle() {
    setPending(true)
    setFailed(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch (error) {
      setFailed(true)
      onError?.(error)
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      data-testid="fullscreen-button"
      type="button"
      variant="ghost"
      size="icon"
      className={cn('size-8', className)}
      title={failed ? '全屏切换失败，点击重试' : label}
      aria-label={label}
      disabled={disabled || pending || state === 'unsupported'}
      onClick={toggle}
    >
      <Icon aria-hidden />
      {failed && (
        <span role="alert" className="sr-only">
          全屏切换失败
        </span>
      )}
    </Button>
  )
}
