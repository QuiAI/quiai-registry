'use client'

import * as React from 'react'
type Timer = {
  status: 'idle' | 'running' | 'paused' | 'stopped' | 'completed'
  remainingMs: number
  deadline: number
}

function durationMs(seconds: number) {
  if (!Number.isSafeInteger(seconds) || seconds <= 0) {
    throw new RangeError('倒计时秒数必须是正整数')
  }
  return seconds * 1000
}

function readTimer(timer: Timer, now: number): Timer {
  const remainingMs = Math.max(0, timer.deadline - now)
  return { ...timer, remainingMs, status: remainingMs ? 'running' : 'completed' }
}

/** 使用截止时间校正后台标签页的计时偏差。start 会重新开始，resume 从暂停处继续。 */
export function useCountdown(seconds = 60) {
  const [timer, setTimer] = React.useState<Timer>(() => ({
    status: 'idle',
    remainingMs: durationMs(seconds),
    deadline: 0,
  }))

  React.useEffect(() => {
    if (timer.status !== 'running') return undefined
    const nextSecond = Math.ceil(timer.remainingMs / 1000) - 1
    const delay = Math.max(0, timer.deadline - Date.now() - nextSecond * 1000)
    const timeout = setTimeout(() => {
      const now = Date.now()
      setTimer((current) => (current === timer ? readTimer(current, now) : current))
    }, delay)
    return () => clearTimeout(timeout)
  }, [timer])

  const start = React.useCallback(
    (duration = seconds) => {
      const remainingMs = durationMs(duration)
      setTimer({ status: 'running', remainingMs, deadline: Date.now() + remainingMs })
    },
    [seconds],
  )

  const pause = React.useCallback(() => {
    const now = Date.now()
    setTimer((current) => {
      if (current.status !== 'running') return current
      const next = readTimer(current, now)
      return next.remainingMs ? { ...next, status: 'paused' } : next
    })
  }, [])

  const resume = React.useCallback(() => {
    const now = Date.now()
    setTimer((current) =>
      current.status === 'paused'
        ? { ...current, status: 'running', deadline: now + current.remainingMs }
        : current,
    )
  }, [])

  const stop = React.useCallback(() => {
    setTimer({ status: 'stopped', remainingMs: 0, deadline: 0 })
  }, [])

  const reset = React.useCallback(() => {
    setTimer({ status: 'idle', remainingMs: durationMs(seconds), deadline: 0 })
  }, [seconds])

  return {
    remaining: Math.ceil(timer.remainingMs / 1000),
    status: timer.status,
    isCounting: timer.status === 'running',
    isComplete: timer.status === 'completed',
    start,
    pause,
    resume,
    stop,
    reset,
  }
}
