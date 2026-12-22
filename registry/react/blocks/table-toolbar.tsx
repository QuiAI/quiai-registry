'use client'

import * as React from 'react'
import { Download, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'

export interface TableToolbarProps {
  search?: string
  onSearchChange?: (value: string) => void
  placeholder?: string
  selectedCount?: number
  onDelete?: () => void
  onExport?: () => void
  onRefresh?: () => void
  refreshing?: boolean
  onAdd?: () => void
  addLabel?: string
  children?: React.ReactNode
  className?: string
  testId?: string
}

export function TableToolbar({
  search = '',
  onSearchChange,
  placeholder = '搜索…',
  selectedCount = 0,
  onDelete,
  onExport,
  onRefresh,
  refreshing,
  onAdd,
  addLabel = '新增',
  children,
  className,
  testId = 'table-toolbar',
}: TableToolbarProps) {
  return (
    <div
      role="group"
      aria-label="表格工具栏"
      data-testid={testId}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {onSearchChange && (
        <div className="flex h-9 w-full items-center gap-2 rounded-md border bg-background px-3 text-muted-foreground shadow-xs focus-within:ring-2 focus-within:ring-ring/50 sm:w-64">
          <Search className="size-4 shrink-0" aria-hidden />
          <Input
            unstyled
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label={placeholder}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {search && (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => onSearchChange('')}
              className="hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      )}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {selectedCount > 0 && onDelete && (
          <Button
            type="button"
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
            批量删除 ({selectedCount})
          </Button>
        )}
        {onRefresh && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="刷新"
            title="刷新"
            disabled={refreshing}
            aria-busy={refreshing}
            onClick={onRefresh}
          >
            {refreshing ? <Loading iconOnly /> : <RefreshCw />}
          </Button>
        )}
        {onExport && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="导出 CSV"
            title="导出 CSV"
            onClick={onExport}
          >
            <Download />
          </Button>
        )}
        {children}
        {onAdd && (
          <Button type="button" onClick={onAdd}>
            <Plus />
            {addLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
