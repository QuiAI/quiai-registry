'use client'

import * as React from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Menu } from '@base-ui/react/menu'
import { cn } from '@/lib/utils'

export interface NavigationItem {
  id: string
  label: string
  icon?: React.ReactNode
  suffix?: React.ReactNode
  children?: NavigationItem[]
}

export interface NavigationMenuProps {
  items: NavigationItem[]
  active: string
  onSelect: (id: string) => void
  collapsed?: boolean
  mode?: 'inline' | 'mixed'
  defaultExpanded?: boolean
  className?: string
}

function contains(item: NavigationItem, active: string): boolean {
  return item.id === active || Boolean(item.children?.some((child) => contains(child, active)))
}

export function NavigationMenu({
  items,
  active,
  onSelect,
  mode = 'inline',
  collapsed,
  defaultExpanded = true,
  className,
}: NavigationMenuProps) {
  const [closed, setClosed] = React.useState<Record<string, boolean>>({})
  function renderItem(item: NavigationItem, depth = 0): React.ReactNode {
    const group = !!item.children?.length
    const compact = collapsed && depth === 0
    const selected = contains(item, active)
    const expanded = !(closed[item.id] ?? (!defaultExpanded && !selected))
    const popup = group && !depth && (mode === 'mixed' || compact)
    const row = cn(
      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[13px] hover:bg-muted [&_svg]:size-4 [&_svg]:shrink-0',
      compact && 'justify-center px-1',
      group && !item.icon && !popup && 'mt-3 text-xs font-medium text-muted-foreground',
      selected &&
        (!group || popup) &&
        'bg-primary/10 font-semibold text-primary hover:bg-primary/10',
    )
    const content = (
      <>
        {item.icon ?? (compact && item.label.slice(0, 1))}
        {!compact && (
          <>
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.suffix}
            {group &&
              (popup ? (
                <ChevronRight />
              ) : (
                <ChevronDown className={cn(!expanded && '-rotate-90')} />
              ))}
          </>
        )}
      </>
    )
    if (popup)
      return (
        <Menu.Root key={item.id}>
          <Menu.Trigger className={row} title={item.label}>
            {content}
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner
              className="isolate z-50 outline-none"
              side="right"
              align="start"
              sideOffset={8}
            >
              <Menu.Popup className="z-50 max-h-[75vh] min-w-48 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
                {item.children!.map((child) => renderItem(child, depth + 1))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      )
    if (group)
      return (
        <div key={item.id}>
          <button
            type="button"
            className={row}
            aria-expanded={expanded}
            onClick={() => setClosed((previous) => ({ ...previous, [item.id]: expanded }))}
          >
            {content}
          </button>
          {expanded && (
            <div className={cn('space-y-0.5', item.icon && 'ml-5 border-l pl-2')}>
              {item.children!.map((child) => renderItem(child, depth + 1))}
            </div>
          )}
        </div>
      )
    if (depth && (mode === 'mixed' || collapsed))
      return (
        <Menu.Item
          key={item.id}
          className={cn(row, 'cursor-pointer outline-none focus:bg-accent')}
          onClick={() => onSelect(item.id)}
        >
          {content}
        </Menu.Item>
      )
    return (
      <button
        key={item.id}
        type="button"
        title={compact ? item.label : undefined}
        aria-current={selected ? 'page' : undefined}
        className={row}
        onClick={() => onSelect(item.id)}
      >
        {content}
      </button>
    )
  }
  return (
    <nav aria-label="导航菜单" className={cn('space-y-0.5', className)}>
      {items.map((item) => renderItem(item))}
    </nav>
  )
}
