'use client'

import * as React from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipTrigger, TooltipProvider, TooltipContent } from '@/components/ui/tooltip'

export interface IconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  'render' | 'size'
> {
  label: string
  size?: 'sm' | 'default' | 'lg'
  side?: React.ComponentProps<typeof TooltipContent>['side']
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
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger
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
        <TooltipContent
          unstyled
          side={side}
          sideOffset={5}
          collisionPadding={8}
          className="z-50 flex max-w-64 items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-sm"
          showArrow={false}
        >
          {label}
          {shortcut && <kbd className="font-mono text-[11px] opacity-75">{shortcut}</kbd>}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
