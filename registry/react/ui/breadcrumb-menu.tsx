'use client'

import * as React from 'react'
import { Check, ChevronDown, ChevronRight } from 'lucide-react'
import { Menu } from '@base-ui/react/menu'

export interface BreadcrumbEntry {
  id: string
  label: React.ReactNode
  alternatives?: { id: string; label: React.ReactNode }[]
}

export function BreadcrumbMenu({
  items,
  onSelect,
}: {
  items: BreadcrumbEntry[]
  onSelect: (id: string) => void
}) {
  return (
    <nav aria-label="面包屑" className="flex min-w-0 items-center gap-1 text-sm">
      {items.map(({ id, label, alternatives }, index) => {
        const current = index === items.length - 1
        const buttonClass =
          'flex min-w-0 items-center gap-1 rounded px-1.5 py-1 hover:bg-muted text-muted-foreground aria-[current=page]:text-foreground'
        return (
          <React.Fragment key={id}>
            {index > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" />}
            {alternatives?.length ? (
              <Menu.Root>
                <Menu.Trigger className={buttonClass} aria-current={current ? 'page' : undefined}>
                  <span className="truncate">{label}</span>
                  <ChevronDown className="size-3.5 shrink-0" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner
                    className="isolate z-50 outline-none"
                    sideOffset={6}
                    align="start"
                  >
                    <Menu.Popup className="z-50 max-h-[min(22rem,var(--available-height))] min-w-40 overflow-y-auto rounded-lg border bg-popover p-1 text-sm text-popover-foreground shadow-md">
                      {alternatives.map((option) => (
                        <Menu.Item
                          key={option.id}
                          onClick={() => onSelect(option.id)}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded px-2 py-1.5 outline-none focus:bg-accent"
                        >
                          {option.label}
                          {option.id === id && <Check className="size-4" />}
                        </Menu.Item>
                      ))}
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            ) : current ? (
              <span aria-current="page" className="truncate px-1.5">
                {label}
              </span>
            ) : (
              <button type="button" onClick={() => onSelect(id)} className={buttonClass}>
                {label}
              </button>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
