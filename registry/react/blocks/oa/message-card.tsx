'use client'

import * as React from 'react'
import {
  Download,
  FileText,
  Forward,
  MessageSquareReply,
  MoreHorizontal,
  ThumbsUp,
} from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type MessageAction = 'like' | 'reply' | 'forward' | 'more'

export type OaMessageData =
  | {
      id: string
      type: 'text'
      sender: string
      avatarText: string
      time: string
      content: string
      mine?: boolean
    }
  | {
      id: string
      type: 'file'
      sender: string
      avatarText: string
      time: string
      fileName: string
      fileSize: string
      mine?: boolean
    }
  | {
      id: string
      type: 'contact'
      sender: string
      avatarText: string
      time: string
      contactName: string
      contactDept: string
      contactAvatarText: string
    }
  | {
      id: string
      type: 'record'
      sender: string
      avatarText: string
      time: string
      title: string
      lines: string[]
    }
  | {
      id: string
      type: 'divider'
      text: string
    }
  | {
      id: string
      type: 'notice'
      actor?: string
      text: string
    }

export interface MessageCardProps {
  message: OaMessageData
  onDownloadFile?: (message: Extract<OaMessageData, { type: 'file' }>) => void
  onAction?: (action: MessageAction, message: OaMessageData) => void
  showQuickActions?: boolean
  className?: string
}

const actionMeta: { key: MessageAction; label: string; icon: React.ComponentType }[] = [
  { key: 'like', label: '点赞', icon: ThumbsUp },
  { key: 'reply', label: '回复', icon: MessageSquareReply },
  { key: 'forward', label: '转发', icon: Forward },
  { key: 'more', label: '更多', icon: MoreHorizontal },
]

export function MessageCard({
  message,
  onDownloadFile,
  onAction,
  showQuickActions = true,
  className,
}: MessageCardProps): React.JSX.Element {
  if (message.type === 'divider') {
    return (
      <div data-slot="message-divider" className={cn('flex items-center gap-3 py-1', className)}>
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] text-muted-foreground">{message.text}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    )
  }

  if (message.type === 'notice') {
    return (
      <p
        data-slot="message-notice"
        className={cn('text-center text-xs text-muted-foreground', className)}
      >
        {message.actor && <span className="font-medium text-foreground">{message.actor} </span>}
        {message.text}
      </p>
    )
  }

  const mine = 'mine' in message && Boolean(message.mine)

  return (
    <div
      data-slot="message-card"
      className={cn('group/msg flex items-start gap-2.5', mine && 'flex-row-reverse', className)}
    >
      <Avatar className="size-8 shrink-0">
        <AvatarFallback className="text-xs">{message.avatarText}</AvatarFallback>
      </Avatar>
      <div className={cn('flex max-w-[78%] flex-col gap-1', mine && 'items-end')}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{message.sender}</span>
          <span className="tabular-nums">{message.time}</span>
        </div>
        <div className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
          {message.type === 'text' && (
            <div
              className={cn(
                'rounded-lg border px-3 py-2 text-sm leading-6',
                mine
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-card-foreground',
              )}
            >
              {message.content}
            </div>
          )}

          {message.type === 'file' && (
            <div className="flex w-72 max-w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-sm font-medium">{message.fileName}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {message.fileSize}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="下载文件"
                className="size-8 shrink-0"
                onClick={() => onDownloadFile?.(message)}
              >
                <Download />
              </Button>
            </div>
          )}

          {message.type === 'contact' && (
            <div className="flex w-64 max-w-full flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
              <div className="border-b border-border bg-muted/40 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
                个人名片
              </div>
              <div className="flex items-center gap-3 p-3">
                <Avatar className="size-9 shrink-0">
                  <AvatarFallback className="text-xs">{message.contactAvatarText}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">{message.contactName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {message.contactDept}
                  </span>
                </div>
              </div>
            </div>
          )}

          {message.type === 'record' && (
            <div className="flex w-80 max-w-full flex-col gap-2 rounded-lg border border-border bg-card p-3 text-card-foreground">
              <span className="border-b border-border pb-1.5 text-sm font-medium">
                {message.title}
              </span>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                {message.lines.map((line, idx) => (
                  <span key={idx} className="truncate">
                    {line}
                  </span>
                ))}
              </div>
            </div>
          )}

          {showQuickActions && (
            <div className="pointer-events-none flex items-center gap-0.5 rounded-md border border-border bg-popover p-0.5 opacity-0 shadow-xs transition-opacity group-hover/msg:pointer-events-auto group-hover/msg:opacity-100">
              {actionMeta.map(({ key, label, icon: Icon }) => (
                <Button
                  key={key}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  title={label}
                  className="size-6 text-muted-foreground"
                  onClick={() => onAction?.(key, message)}
                >
                  <Icon />
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
