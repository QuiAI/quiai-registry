'use client'

import * as React from 'react'
import { Tooltip } from '@base-ui/react/tooltip'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface IconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  'render' | 'size'
> {
  label: string
  size?: 'sm' | 'default' | 'lg'
  side?: Tooltip.Positioner.Props['side']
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
    <Tooltip.Provider delay={300}>
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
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
          }
        />
        <Tooltip.Portal>
          <Tooltip.Positioner
            className="isolate z-50 outline-none"
            side={side}
            sideOffset={5}
            collisionPadding={8}
          >
            <Tooltip.Popup className="z-50 flex max-w-64 items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-sm">
              {label}
              {shortcut && <kbd className="font-mono text-[11px] opacity-75">{shortcut}</kbd>}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
