'use client'

import * as React from 'react'
import { CornerDownLeft, Search } from 'lucide-react'
import { Dialog, DialogClose, DialogTitle, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

export interface CommandItem {
  id: string
  label: string
  icon?: React.ReactNode
  keywords?: string[]
  hint?: string
  group?: string
}

export interface CommandPaletteProps {
  items: CommandItem[]
  onSelect: (id: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  shortcut?: boolean
  placeholder?: string
}

function matches(item: CommandItem, terms: string[]) {
  if (terms.length === 0) return true
  const haystack = [item.label, item.id, item.hint ?? '', ...(item.keywords ?? [])]
    .join(' ')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}

export function CommandPalette({
  items,
  onSelect,
  open,
  onOpenChange,
  shortcut = true,
  placeholder = '搜索页面或操作…',
}: CommandPaletteProps) {
  const [internal, setInternal] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [selected, setSelected] = React.useState(0)
  const listId = React.useId()
  const activeOptionRef = React.useRef<HTMLDivElement>(null)
  const visible = open ?? internal

  function reset() {
    setQuery('')
    setSelected(0)
  }

  function show(value: boolean) {
    if (open === undefined) setInternal(value)
    if (!value) reset()
    onOpenChange?.(value)
  }

  React.useEffect(() => {
    if (!shortcut) return undefined
    function handleKey(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        const next = !visible
        if (open === undefined) setInternal(next)
        if (!next) {
          setQuery('')
          setSelected(0)
        }
        onOpenChange?.(next)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [shortcut, visible, open, onOpenChange])

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const groups = new Map<string, CommandItem[]>()
  for (const item of items) {
    if (!matches(item, terms)) continue
    const key = item.group ?? ''
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  const visibleItems = [...groups.values()].flat()
  const activeIndex = visibleItems.length === 0 ? -1 : Math.min(selected, visibleItems.length - 1)

  React.useEffect(() => {
    if (!visible || activeIndex < 0) return
    activeOptionRef.current?.scrollIntoView({ block: 'nearest' })
  }, [visible, activeIndex])

  function choose(item: CommandItem) {
    show(false)
    onSelect(item.id)
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (visibleItems.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelected((activeIndex + 1) % visibleItems.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelected((activeIndex - 1 + visibleItems.length) % visibleItems.length)
    } else if (event.key === 'Enter') {
      const item = visibleItems[activeIndex]
      if (item) {
        event.preventDefault()
        choose(item)
      }
    }
  }

  return (
    <Dialog open={visible} onOpenChange={show}>
      <DialogContent
        unstyled
        aria-describedby={undefined}
        className="fixed top-[12vh] left-1/2 z-50 w-[min(560px,94vw)] -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl"
        overlayClassName="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">命令面板</DialogTitle>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-muted-foreground" />
          <Input
            unstyled
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-label="命令面板搜索"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelected(0)
            }}
            onKeyDown={onInputKeyDown}
            className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"
            placeholder={placeholder}
          />
          <DialogClose className="rounded border px-1.5 text-xs text-muted-foreground">
            Esc
          </DialogClose>
        </div>
        <div id={listId} role="listbox" className="max-h-[55dvh] scroll-py-2 overflow-y-auto p-2">
          {visibleItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">没有匹配结果</div>
          ) : (
            Array.from(groups, ([name, options]) => (
              <div key={name} role="group" aria-label={name || undefined}>
                {name && <div className="px-2 py-2 text-xs text-muted-foreground">{name}</div>}
                {options.map((item) => {
                  const index = visibleItems.indexOf(item)
                  const active = index === activeIndex
                  return (
                    <div
                      key={item.id}
                      ref={active ? activeOptionRef : undefined}
                      role="option"
                      aria-selected={active}
                      data-selected={active}
                      onMouseEnter={() => setSelected(index)}
                      onClick={() => choose(item)}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm data-[selected=true]:bg-accent [&_svg]:size-4"
                    >
                      {item.icon}
                      {item.label}
                      {item.hint && (
                        <span className="ml-auto text-xs text-muted-foreground">{item.hint}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t px-4 py-2.5 text-xs text-muted-foreground">
          ↑ ↓ 切换 <CornerDownLeft className="ml-2 size-3" /> 确认
        </div>
      </DialogContent>
    </Dialog>
  )
}
