'use client'

import * as React from 'react'
import { Image, Paperclip, Send, Smile } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface ChatComposerProps {
  placeholder?: string
  onSend?: (text: string) => void
  onEmoji?: () => void
  onImage?: () => void
  onFile?: () => void
  disabled?: boolean
  className?: string
}

export function ChatComposer({
  placeholder = '输入消息',
  onSend,
  onEmoji,
  onImage,
  onFile,
  disabled = false,
  className,
}: ChatComposerProps): React.JSX.Element {
  const [draft, setDraft] = React.useState('')

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || disabled) return
    onSend?.(text)
    setDraft('')
  }

  return (
    <form
      data-slot="chat-composer"
      onSubmit={submit}
      className={cn(
        'flex shrink-0 items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-foreground',
        className,
      )}
    >
      <Input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="h-9 flex-1 text-sm"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="表情"
        className="size-8"
        onClick={onEmoji}
      >
        <Smile />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="发送图片"
        className="size-8"
        onClick={onImage}
      >
        <Image />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="发送文件"
        className="size-8"
        onClick={onFile}
      >
        <Paperclip />
      </Button>
      <Button
        type="submit"
        size="icon"
        aria-label="发送"
        disabled={disabled || !draft.trim()}
        className="size-8"
      >
        <Send />
      </Button>
    </form>
  )
}
