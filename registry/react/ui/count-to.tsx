'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'

export interface CountToProps {
  startValue?: number
  endValue: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  separator?: string
  decimal?: string
  useEasing?: boolean
  onFinished?: () => void
  className?: string
}

export function CountTo({
  startValue = 0,
  endValue,
  duration = 1500,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = ',',
  decimal = '.',
  useEasing = true,
  onFinished,
  className,
}: CountToProps) {
  const [current, setCurrent] = React.useState(startValue)
  const finished = React.useRef(onFinished)
  React.useEffect(() => {
    finished.current = onFinished
  }, [onFinished])

  React.useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animate = !reduced && Number.isFinite(duration) && duration > 0 && startValue !== endValue
    const started = performance.now()

    function tick(now: number) {
      const progress = animate ? Math.max(0, (now - started) / duration) : 1
      if (progress >= 1) {
        setCurrent(endValue)
        finished.current?.()
        return
      }
      const fraction = useEasing ? 1 - (1 - progress) ** 3 : progress
      setCurrent(startValue + (endValue - startValue) * fraction)
      frame = requestAnimationFrame(tick)
    }

    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [startValue, endValue, duration, useEasing])

  const digits = Math.max(0, Math.min(20, Math.trunc(decimals) || 0))
  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    [digits],
  )

  function format(number: number) {
    const output = formatter
      .formatToParts(number)
      .map((part) => {
        if (part.type === 'group') return separator
        if (part.type === 'decimal') return decimal
        return part.value
      })
      .join('')
    return prefix + output + suffix
  }

  return (
    <span data-testid="count-to" className={cn('tabular-nums', className)}>
      <span aria-hidden>{format(current)}</span>
      <span className="sr-only">{format(endValue)}</span>
    </span>
  )
}
