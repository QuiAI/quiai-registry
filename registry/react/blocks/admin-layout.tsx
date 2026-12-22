'use client'

import * as React from 'react'

import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetClose, SheetTitle, SheetContent } from '@/components/ui/sheet'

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
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="gap-0 max-w-[90vw] overflow-y-auto bg-background shadow-xl data-[side=left]:w-72 data-[side=left]:sm:max-w-[90vw]"
          aria-describedby={undefined}
          overlayClassName="fixed inset-0 z-40 bg-black/40"
          showCloseButton={false}
        >
          <SheetTitle className="sr-only">导航菜单</SheetTitle>
          <SheetClose
            className="absolute top-4 right-3 rounded p-1 hover:bg-muted"
            aria-label="关闭导航"
          >
            <X className="size-4" />
          </SheetClose>
          {sidebar}
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b">{header}</header>
        {tabs}
        <main className={cn('min-h-0 flex-1 overflow-auto', contentClassName)}>{children}</main>
        {footer && <footer className="shrink-0 border-t">{footer}</footer>}
      </div>
    </div>
  )
}
