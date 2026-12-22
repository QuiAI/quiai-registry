'use client'

import * as React from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface ConversationItem {
  id: string
  name: string
  avatarText: string
  lastMessage: string
  time: string
  unread?: number
  pinned?: boolean
}

export interface ConversationListProps {
  items: ConversationItem[]
  activeId?: string
  onSelect: (id: string) => void
  title?: string
  searchPlaceholder?: string
  className?: string
}

export function ConversationList({
  items,
  activeId,
  onSelect,
  title = '消息',
  searchPlaceholder = '搜索会话或消息',
  className,
}: ConversationListProps): React.JSX.Element {
  const [query, setQuery] = React.useState('')
  const [pinnedExpanded, setPinnedExpanded] = React.useState(false)

  const pinned = items.filter((item) => item.pinned)
  const visiblePinned = pinnedExpanded ? pinned : pinned.slice(0, 4)
  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return item.name.toLowerCase().includes(q) || item.lastMessage.toLowerCase().includes(q)
  })

  return (
    <aside
      data-slot="conversation-list"
      className={cn(
        'flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-muted/20 text-foreground',
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-border p-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          <span className="text-xs text-muted-foreground tabular-nums">{items.length}</span>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-8 pl-8 text-xs"
          />
        </div>
        {pinned.length > 0 && (
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {visiblePinned.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-md p-1 transition-colors hover:bg-accent',
                  item.id === activeId && 'bg-accent',
                )}
              >
                <Avatar className="size-8">
                  <AvatarFallback className="text-xs">{item.avatarText}</AvatarFallback>
                </Avatar>
                <span className="w-full truncate text-center text-[11px] text-muted-foreground">
                  {item.name}
                </span>
              </button>
            ))}
            {pinned.length > 4 && (
              <button
                type="button"
                onClick={() => setPinnedExpanded((prev) => !prev)}
                className="flex flex-col items-center gap-1 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <span className="flex size-8 items-center justify-center rounded-full border border-border bg-background">
                  {pinnedExpanded ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </span>
                <span className="text-[11px]">{pinnedExpanded ? '收起' : '展开'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <div className="flex flex-col gap-0.5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent',
                item.id === activeId && 'bg-accent',
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="size-9">
                  <AvatarFallback className="text-xs">{item.avatarText}</AvatarFallback>
                </Avatar>
                {item.unread ? (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] leading-4 font-semibold text-destructive-foreground tabular-nums">
                    {item.unread > 99 ? '99+' : item.unread}
                  </span>
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{item.name}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                    {item.time}
                  </span>
                </div>
                <span className="truncate text-xs text-muted-foreground">{item.lastMessage}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
