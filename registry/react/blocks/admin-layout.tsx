'use client'

import * as React from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface AdminLayoutProps {
  header: React.ReactNode
  sidebar: React.ReactNode
  tabs?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  collapsed?: boolean
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  className?: string
  contentClassName?: string
  sidebarClassName?: string
}

export function AdminLayout({
  header,
  sidebar,
  tabs,
  footer,
  children,
  collapsed,
  mobileOpen,
  onMobileOpenChange,
  className,
  contentClassName,
  sidebarClassName,
}: AdminLayoutProps) {
  return (
    <div className={cn('flex h-dvh overflow-hidden bg-background text-foreground', className)}>
      <aside
        className={cn(
          'hidden shrink-0 overflow-y-auto border-r md:block',
          collapsed ? 'w-16' : 'w-60',
          sidebarClassName,
        )}
      >
        {sidebar}
      </aside>
      <Dialog.Root open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
          <Dialog.Popup
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[90vw] overflow-y-auto bg-background shadow-xl"
            aria-describedby={undefined}
          >
            <Dialog.Title className="sr-only">导航菜单</Dialog.Title>
            <Dialog.Close
              className="absolute top-4 right-3 rounded p-1 hover:bg-muted"
              aria-label="关闭导航"
            >
              <X className="size-4" />
            </Dialog.Close>
            {sidebar}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b">{header}</header>
        {tabs}
        <main className={cn('min-h-0 flex-1 overflow-auto', contentClassName)}>{children}</main>
        {footer && <footer className="shrink-0 border-t">{footer}</footer>}
      </div>
    </div>
  )
}
