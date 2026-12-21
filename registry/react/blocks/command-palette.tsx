"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Command } from "cmdk"
import { CornerDownLeft, Search } from "lucide-react"
import { Dialog } from "radix-ui"

export interface CommandItem {
  id: string
  label: string
  icon?: ReactNode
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

export function CommandPalette({ items, onSelect, open, onOpenChange, shortcut = true,
  placeholder = "搜索页面或操作…" }: CommandPaletteProps) {
  const [internal, setInternal] = useState(false)
  const visible = open ?? internal
  function show(value: boolean) {
    if (open === undefined) setInternal(value)
    onOpenChange?.(value)
  }
  useEffect(() => {
    if (!shortcut) return
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        show(!visible)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  })
  const groups = new Map<string, CommandItem[]>()
  for (const item of items) {
    const key = item.group ?? ""
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(item)
  }
  return (
    <Dialog.Root open={visible} onOpenChange={show}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-[12vh] left-1/2 z-50 w-[min(560px,94vw)] -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl">
          <Dialog.Title className="sr-only">命令面板</Dialog.Title>
          <Command loop label="命令面板">
            <div className="flex items-center gap-3 border-b px-4">
              <Search className="size-4 text-muted-foreground" />
              <Command.Input autoFocus className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder={placeholder} />
              <Dialog.Close className="rounded border px-1.5 text-xs text-muted-foreground">Esc</Dialog.Close>
            </div>
            <Command.List className="max-h-[55dvh] scroll-py-2 overflow-y-auto p-2">
              <Command.Empty className="p-8 text-center text-sm text-muted-foreground">没有匹配结果</Command.Empty>
              {Array.from(groups, ([name, options]) => (
                <Command.Group key={name} heading={name || undefined} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground">
                  {options.map(item => (
                    <Command.Item key={item.id} value={item.id} keywords={[item.label, ...(item.keywords ?? [])]}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm data-[selected=true]:bg-accent [&_svg]:size-4"
                      onSelect={() => { show(false); onSelect(item.id) }}>
                      {item.icon}{item.label}<span className="ml-auto text-xs text-muted-foreground">{item.hint}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
            <div className="flex items-center justify-end gap-2 border-t px-4 py-2.5 text-xs text-muted-foreground">↑ ↓ 切换 <CornerDownLeft className="ml-2 size-3" /> 确认</div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
