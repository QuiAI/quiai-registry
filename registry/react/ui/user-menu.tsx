'use client'

import * as React from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { Avatar } from '@base-ui/react/avatar'
import { Menu } from '@base-ui/react/menu'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface UserMenuItem {
  label: string
  icon?: LucideIcon
  onSelect: () => void
  disabled?: boolean
  destructive?: boolean
  separatorBefore?: boolean
}

export interface UserMenuProps {
  name: string
  email?: string
  avatarUrl?: string
  compact?: boolean
  items: readonly UserMenuItem[]
  className?: string
}

export function UserMenu({ name, email, avatarUrl, compact, items, className }: UserMenuProps) {
  const initial = Array.from(name.trim())[0]?.toUpperCase() || '?'
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            type="button"
            data-testid="user-menu"
            aria-label={`${name} 的账户菜单`}
            variant="ghost"
            size="sm"
            className={cn(
              'gap-2 px-1 has-[>svg]:px-1',
              compact && 'size-8 rounded-full p-0',
              className,
            )}
          >
            <Avatar.Root className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-medium text-primary-foreground">
              {avatarUrl && (
                <Avatar.Image src={avatarUrl} alt="" className="size-full object-cover" />
              )}
              <Avatar.Fallback>{initial}</Avatar.Fallback>
            </Avatar.Root>
            {!compact && (
              <>
                <span className="max-w-32 truncate text-xs">{name}</span>
                <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
              </>
            )}
          </Button>
        }
      />
      <Menu.Portal>
        <Menu.Positioner
          className="isolate z-50 outline-none"
          align="end"
          collisionPadding={10}
          sideOffset={6}
        >
          <Menu.Popup className="z-50 max-h-[var(--available-height)] w-52 max-w-[calc(100vw-1.25rem)] overflow-auto rounded-lg border bg-background p-1 text-foreground shadow-md">
            <Menu.Group>
              <Menu.GroupLabel className="px-2 py-1.5">
                <span className="block truncate text-sm font-medium">{name}</span>
                {email && (
                  <span className="block truncate text-xs text-muted-foreground">{email}</span>
                )}
              </Menu.GroupLabel>
              {items.map(
                (
                  { label, icon: Icon, onSelect, disabled, destructive, separatorBefore },
                  index,
                ) => (
                  <React.Fragment key={label}>
                    {(index === 0 || separatorBefore || destructive) && (
                      <Menu.Separator className="-mx-1 my-1 h-px bg-border" />
                    )}
                    <Menu.Item
                      onClick={onSelect}
                      disabled={disabled}
                      className={cn(
                        'flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
                        destructive &&
                          'text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive',
                      )}
                    >
                      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                      {label}
                    </Menu.Item>
                  </React.Fragment>
                ),
              )}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
