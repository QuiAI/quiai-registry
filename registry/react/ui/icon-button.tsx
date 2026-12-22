'use client'

import * as React from 'react'
import { Tooltip } from 'radix-ui'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface IconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  'asChild' | 'size'
> {
  label: string
  size?: 'sm' | 'default' | 'lg'
  side?: React.ComponentProps<typeof Tooltip.Content>['side']
  shortcut?: string
}

export function IconButton({
  label,
  size = 'default',
  side = 'top',
  shortcut,
  variant = 'ghost',
  type = 'button',
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Button
            type={type}
            variant={variant}
            size="icon"
            data-testid="icon-button"
            aria-label={label}
            className={cn(
              'size-8',
              size === 'sm' && 'size-7 [&_svg]:size-3.5',
              size === 'lg' && 'size-9 [&_svg]:size-4.5',
              className,
            )}
            {...props}
          >
            {children}
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side={side}
            sideOffset={5}
            collisionPadding={8}
            className="z-50 flex max-w-64 items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-sm"
          >
            {label}
            {shortcut && <kbd className="font-mono text-[11px] opacity-75">{shortcut}</kbd>}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
