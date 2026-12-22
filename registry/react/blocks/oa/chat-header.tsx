'use client'

import * as React from 'react'
import { Phone, Search, Settings, Users } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface ChatHeaderProps {
  title: string
  avatarText: string
  memberCount?: number
  notice?: string
  onCall?: () => void
  onSearch?: () => void
  onSettings?: () => void
  className?: string
}

export function ChatHeader({
  title,
  avatarText,
  memberCount,
  notice,
  onCall,
  onSearch,
  onSettings,
  className,
}: ChatHeaderProps): React.JSX.Element {
  return (
    <header
      data-slot="chat-header"
      className={cn(
        'flex h-14 shrink-0 items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 text-foreground',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-8 shrink-0">
          <AvatarFallback className="text-xs">{avatarText}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold">{title}</span>
            {memberCount !== undefined && (
              <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums">
                <Users className="size-3" />
                {memberCount}
              </span>
            )}
          </div>
          {notice && <span className="truncate text-xs text-muted-foreground">{notice}</span>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="语音通话"
          className="size-8"
          onClick={onCall}
        >
          <Phone />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="搜索聊天记录"
          className="size-8"
          onClick={onSearch}
        >
          <Search />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="会话设置"
          className="size-8"
          onClick={onSettings}
        >
          <Settings />
        </Button>
      </div>
    </header>
  )
}
