'use client'

import * as React from 'react'
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Forward,
  Image,
  MessageSquareReply,
  MoreHorizontal,
  Paperclip,
  Phone,
  Search,
  Send,
  Settings,
  Smile,
  ThumbsUp,
  Users,
} from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface OaConversation {
  id: string
  name: string
  avatarText: string
  lastMessage: string
  time: string
  unread?: number
  pinned?: boolean
  memberCount?: number
  notice?: string
}

export type OaMessage =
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

export interface OaChatProps {
  conversations: OaConversation[]
  activeId: string
  onSelectConversation: (id: string) => void
  messages: OaMessage[]
  onSend?: (text: string) => void
  onDownloadFile?: (message: Extract<OaMessage, { type: 'file' }>) => void
  onMessageAction?: (action: 'like' | 'reply' | 'forward' | 'more', message: OaMessage) => void
  className?: string
}

function MessageQuickActions({
  onAction,
}: {
  onAction?: (action: 'like' | 'reply' | 'forward' | 'more') => void
}) {
  return (
    <div className="pointer-events-none flex items-center gap-0.5 rounded-md border border-border bg-popover p-0.5 opacity-0 shadow-xs transition-opacity group-hover/msg:pointer-events-auto group-hover/msg:opacity-100">
      {[
        { key: 'like' as const, label: '点赞', icon: ThumbsUp },
        { key: 'reply' as const, label: '回复', icon: MessageSquareReply },
        { key: 'forward' as const, label: '转发', icon: Forward },
        { key: 'more' as const, label: '更多', icon: MoreHorizontal },
      ].map(({ key, label, icon: Icon }) => (
        <Button
          key={key}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={label}
          title={label}
          className="size-6 text-muted-foreground"
          onClick={() => onAction?.(key)}
        >
          <Icon />
        </Button>
      ))}
    </div>
  )
}

export function OaChat({
  conversations,
  activeId,
  onSelectConversation,
  messages,
  onSend,
  onDownloadFile,
  onMessageAction,
  className,
}: OaChatProps): React.JSX.Element {
  const [query, setQuery] = React.useState('')
  const [pinnedExpanded, setPinnedExpanded] = React.useState(false)
  const [draft, setDraft] = React.useState('')

  const active = conversations.find((item) => item.id === activeId) ?? conversations[0]
  const pinned = conversations.filter((item) => item.pinned)
  const visiblePinned = pinnedExpanded ? pinned : pinned.slice(0, 4)
  const filtered = conversations.filter((item) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return item.name.toLowerCase().includes(q) || item.lastMessage.toLowerCase().includes(q)
  })

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onSend?.(text)
    setDraft('')
  }

  return (
    <div
      data-slot="oa-chat"
      className={cn(
        'flex h-[620px] min-h-[480px] overflow-hidden rounded-xl border border-border bg-background text-foreground',
        className,
      )}
    >
      {/* 会话列表栏 */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-border bg-muted/20">
        <div className="flex flex-col gap-3 border-b border-border p-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight">消息</h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {conversations.length}
            </span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索会话或消息"
              className="h-8 pl-8 text-xs"
            />
          </div>
          {pinned.length > 0 && (
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {visiblePinned.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectConversation(item.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-md p-1 transition-colors hover:bg-accent',
                    item.id === active?.id && 'bg-accent',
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
                onClick={() => onSelectConversation(item.id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent',
                  item.id === active?.id && 'bg-accent',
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

      {/* 会话主窗口 */}
      <section className="flex min-w-0 flex-1 flex-col bg-background">
        {/* 顶栏 */}
        {active && (
          <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-8 shrink-0">
                <AvatarFallback className="text-xs">{active.avatarText}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold">{active.name}</span>
                  {active.memberCount !== undefined && (
                    <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums">
                      <Users className="size-3" />
                      {active.memberCount}
                    </span>
                  )}
                </div>
                {active.notice && (
                  <span className="truncate text-xs text-muted-foreground">{active.notice}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="语音通话" className="size-8">
                <Phone />
              </Button>
              <Button variant="ghost" size="icon" aria-label="搜索聊天记录" className="size-8">
                <Search />
              </Button>
              <Button variant="ghost" size="icon" aria-label="会话设置" className="size-8">
                <Settings />
              </Button>
            </div>
          </header>
        )}

        {/* 消息流 */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/15 p-4">
          {messages.map((message) => {
            if (message.type === 'divider') {
              return (
                <div key={message.id} className="flex items-center gap-3 py-1">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-[11px] text-muted-foreground">{message.text}</span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              )
            }
            if (message.type === 'notice') {
              return (
                <p key={message.id} className="text-center text-xs text-muted-foreground">
                  {message.actor && (
                    <span className="font-medium text-foreground">{message.actor} </span>
                  )}
                  {message.text}
                </p>
              )
            }

            const mine = 'mine' in message && Boolean(message.mine)
            return (
              <div
                key={message.id}
                className={cn('group/msg flex items-start gap-2.5', mine && 'flex-row-reverse')}
              >
                <Avatar className="size-8 shrink-0">
                  <AvatarFallback className="text-xs">{message.avatarText}</AvatarFallback>
                </Avatar>
                <div className={cn('flex max-w-[72%] flex-col gap-1', mine && 'items-end')}>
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
                            <AvatarFallback className="text-xs">
                              {message.contactAvatarText}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate text-sm font-medium">
                              {message.contactName}
                            </span>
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
                    <MessageQuickActions
                      onAction={(action) => onMessageAction?.(action, message)}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 输入框 */}
        <form
          onSubmit={submit}
          className="flex shrink-0 items-center gap-2 border-t border-border bg-background px-3 py-2.5"
        >
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={active ? `发送给 ${active.name}` : '输入消息'}
            className="h-9 flex-1 text-sm"
          />
          <Button type="button" variant="ghost" size="icon" aria-label="表情" className="size-8">
            <Smile />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="发送图片"
            className="size-8"
          >
            <Image />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="发送文件"
            className="size-8"
          >
            <Paperclip />
          </Button>
          <Button
            type="submit"
            size="icon"
            aria-label="发送"
            disabled={!draft.trim()}
            className="size-8"
          >
            <Send />
          </Button>
        </form>
      </section>
    </div>
  )
}
