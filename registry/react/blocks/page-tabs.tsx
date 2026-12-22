'use client'

import * as React from 'react'
import { Pin, RotateCw, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuItem,
  ContextMenuContent,
} from '@/components/ui/context-menu'

export interface PageTab {
  id: string
  label: string
  icon?: React.ReactNode
  pinned?: boolean
}

export interface PageTabsProps {
  tabs: PageTab[]
  active: string
  onSelect: (id: string) => void
  onChange: (tabs: PageTab[]) => void
  onRefresh?: (id: string) => void
  onFullscreen?: (id: string) => void
  className?: string
}

export function PageTabs({
  tabs,
  active,
  onSelect,
  onChange,
  onRefresh,
  onFullscreen,
  className,
}: PageTabsProps) {
  const activeButton = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (!active || tabs.length === 0) return undefined
    activeButton.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return undefined
  }, [active, tabs])
  function close(matches: (index: number) => boolean) {
    const next = tabs.filter((tab, index) => tab.pinned || !matches(index))
    if (!next.some((tab) => tab.id === active)) {
      const previous = tabs.findIndex((tab) => tab.id === active)
      const remainingLeft = tabs.slice(0, previous).filter((tab) => next.includes(tab)).length
      onSelect((next[remainingLeft] ?? next.at(-1))?.id ?? '')
    }
    onChange(next)
  }
  return (
    <div className={cn('flex min-w-0 items-center border-b bg-muted/50 text-[13px]', className)}>
      <nav aria-label="已打开页面" className="flex flex-1 overflow-x-auto">
        {tabs.map((tab, index) => {
          const current = tab.id === active
          const actions = [
            { label: '关闭当前', match: (i: number) => i === index },
            { label: '关闭左侧', match: (i: number) => i < index },
            { label: '关闭右侧', match: (i: number) => i > index },
            { label: '关闭其他', match: (i: number) => i !== index },
            { label: '关闭全部', match: () => true },
          ]
          const menuClass =
            'cursor-pointer rounded px-3 py-1.5 outline-none focus:bg-accent data-[disabled]:opacity-40'
          return (
            <ContextMenu key={tab.id}>
              <ContextMenuTrigger
                render={
                  <div
                    className={cn(
                      'flex shrink-0 items-center gap-1 border-r px-2 text-muted-foreground hover:bg-background',
                      current && 'bg-background text-primary shadow-[inset_0_2px_var(--primary)]',
                    )}
                  >
                    <button
                      ref={current ? activeButton : undefined}
                      type="button"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => onSelect(tab.id)}
                      className="flex h-10 items-center gap-1.5 px-1 [&_svg]:size-3.5"
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                    {tab.pinned ? (
                      <Pin className="size-3" />
                    ) : (
                      <button
                        type="button"
                        aria-label={`关闭${tab.label}`}
                        onClick={() => close((i) => i === index)}
                        className="rounded p-0.5 hover:bg-muted"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                }
              />
              <ContextMenuContent
                side="right"
                align="start"
                alignOffset={4}
                className="z-50 min-w-36 rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-lg"
              >
                {onFullscreen && (
                  <ContextMenuItem className={menuClass} onClick={() => onFullscreen(tab.id)}>
                    内容全屏
                  </ContextMenuItem>
                )}
                {onRefresh && (
                  <ContextMenuItem className={menuClass} onClick={() => onRefresh(tab.id)}>
                    刷新页面
                  </ContextMenuItem>
                )}
                {actions.map((action) => (
                  <ContextMenuItem
                    key={action.label}
                    className={menuClass}
                    disabled={!tabs.some((item, i) => !item.pinned && action.match(i))}
                    onClick={() => close(action.match)}
                  >
                    {action.label}
                  </ContextMenuItem>
                ))}
              </ContextMenuContent>
            </ContextMenu>
          )
        })}
      </nav>
      {onRefresh && active && (
        <button
          type="button"
          className="p-3 hover:bg-accent"
          aria-label="刷新当前页面"
          onClick={() => onRefresh(active)}
        >
          <RotateCw className="size-4" />
        </button>
      )}
    </div>
  )
}
