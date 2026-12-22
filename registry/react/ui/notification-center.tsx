'use client'

import * as React from 'react'
import { Bell, BellOff, CheckCheck, Trash2 } from 'lucide-react'
import { Popover } from '@base-ui/react/popover'
import { Tabs } from '@base-ui/react/tabs'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface NotificationItem {
  id: string
  title: string
  description?: string
  category?: string
  time?: string
  read?: boolean
}

export interface NotificationCenterProps {
  items: readonly NotificationItem[]
  onRead?: (id: string) => void
  /** The category is undefined on the "全部" tab. */
  onReadAll?: (category?: string) => void
  onClear?: (category?: string) => void
  onSelect?: (item: NotificationItem) => void
  className?: string
}

export function NotificationCenter({
  items,
  onRead,
  onReadAll,
  onClear,
  onSelect,
  className,
}: NotificationCenterProps) {
  const [filter, setFilter] = React.useState('')
  const categories = [...new Set(items.map((item) => item.category || ''))].filter(Boolean)
  const active = categories.includes(filter) ? filter : ''
  const unread = items.filter((item) => !item.read).length
  const visible = active ? items.filter((item) => item.category === active) : items

  return (
    <Popover.Root>
      <Popover.Trigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-testid="notification-center"
            aria-label={`消息通知，${unread} 条未读`}
            className={cn('relative size-8', className)}
          >
            <Bell aria-hidden />
            {unread > 0 && (
              <span
                aria-hidden
                className="absolute -top-0.5 -right-1 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] leading-4 font-semibold text-white tabular-nums ring-2 ring-background"
              >
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </Button>
        }
      />
      <Popover.Portal>
        <Popover.Positioner
          className="isolate z-50 outline-none"
          align="end"
          sideOffset={8}
          collisionPadding={12}
        >
          <Popover.Popup
            aria-label="消息通知"
            className="z-50 w-[min(22rem,calc(100vw-1.5rem))] max-h-[var(--available-height)] overflow-auto rounded-lg border bg-background text-foreground shadow-lg"
          >
            <Tabs.Root value={active} onValueChange={setFilter}>
              <Tabs.List aria-label="通知分类" className="flex gap-2 overflow-x-auto border-b px-3">
                {['', ...categories].map((category) => {
                  const count = category
                    ? items.filter((item) => item.category === category && !item.read).length
                    : unread
                  return (
                    <Tabs.Tab
                      key={category}
                      value={category}
                      className="inline-flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-1.5 py-3 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:border-primary data-active:font-medium data-active:text-foreground"
                    >
                      {category || '全部'}
                      {count > 0 && (
                        <span className="rounded bg-muted px-1 text-[10px] tabular-nums">
                          {count}
                        </span>
                      )}
                    </Tabs.Tab>
                  )
                })}
              </Tabs.List>
              <Tabs.Panel value={active} className="max-h-72 overflow-y-auto p-1 outline-ring">
                {visible.length === 0 && (
                  <div
                    role="status"
                    className="flex h-32 flex-col items-center justify-center gap-2 text-xs text-muted-foreground"
                  >
                    <BellOff className="size-5" aria-hidden />
                    暂无通知
                  </div>
                )}
                {visible.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!onSelect && (!onRead || item.read)}
                    onClick={() => {
                      if (!item.read) onRead?.(item.id)
                      onSelect?.(item)
                    }}
                    className="flex w-full items-start gap-2.5 rounded-md px-3 py-2.5 text-left outline-none enabled:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span
                      className={cn(
                        'mt-1.5 size-1.5 shrink-0 rounded-full',
                        !item.read && 'bg-primary',
                      )}
                    >
                      {!item.read && <span className="sr-only">未读</span>}
                    </span>
                    <span className="min-w-0 flex-1 text-sm wrap-anywhere">
                      <span className={item.read ? 'text-muted-foreground' : 'font-medium'}>
                        {item.title}
                      </span>
                      {item.description && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      )}
                    </span>
                    {item.time && (
                      <span className="mt-0.5 text-xs text-muted-foreground">{item.time}</span>
                    )}
                  </button>
                ))}
              </Tabs.Panel>
            </Tabs.Root>
            {(onReadAll || onClear) && visible.length > 0 && (
              <div className="flex justify-between gap-2 border-t p-1.5">
                {onReadAll && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-xs"
                    disabled={visible.every((item) => item.read)}
                    onClick={() => onReadAll(active || undefined)}
                  >
                    <CheckCheck aria-hidden />
                    全部已读
                  </Button>
                )}
                {onClear && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-xs text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      onClear(active || undefined)
                      setFilter('')
                    }}
                  >
                    <Trash2 aria-hidden />
                    清空{active || '全部'}
                  </Button>
                )}
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
