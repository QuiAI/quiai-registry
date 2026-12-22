'use client'

import * as React from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ThemeSwitcherProps {
  dark?: boolean
  onDarkChange?: (dark: boolean) => void
  animate?: boolean
}

export function ThemeSwitcher({ dark, onDarkChange, animate = true }: ThemeSwitcherProps) {
  const [internal, setInternal] = React.useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )
  const active = dark ?? internal
  React.useEffect(() => {
    if (dark === undefined) document.documentElement.classList.toggle('dark', internal)
  }, [dark, internal])

  const label = active ? '切换到浅色模式' : '切换到深色模式'
  function change() {
    if (dark === undefined) setInternal(!active)
    onDarkChange?.(!active)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      onClick={(event) => {
        if (
          !animate ||
          !document.startViewTransition ||
          matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          change()
          return
        }
        const { clientX: x, clientY: y } = event
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
        const transition = document.startViewTransition(() => flushSync(change))
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
                opacity: [1, 1],
              },
              { duration: 320, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' },
            )
          })
          .catch(() => {
            /* A subsequent toggle may skip this transition. */
          })
      }}
    >
      {active ? <Sun /> : <Moon />}
    </Button>
  )
}
