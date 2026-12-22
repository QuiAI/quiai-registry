'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import {
  type ColumnDef,
  type RowData,
  type RowSelectionState,
  columnVisibilityFeature,
  createPaginatedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

export const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<typeof dataTableFeatures, TData>[]
  data: TData[]
  getRowId?: (row: TData, index: number) => string
  /** Provide pageSize to enable pagination. Page numbers start at 1. */
  pageSize?: number
  page?: number
  /** Provide total row count to enable server-side pagination (expects `data` to contain only the current page). */
  total?: number
  onPageChange?: (page: number) => void
  /** Use stable row IDs when filtering or reordering the data. */
  selection?: RowSelectionState
  onSelectionChange?: (selection: RowSelectionState) => void
  rowLabel?: (row: TData) => string
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  emptyText?: string
  testId?: string
  className?: string
}

function SelectBox({
  label,
  checked,
  toggle,
}: {
  label: string
  checked: boolean | 'indeterminate'
  toggle: () => void
}) {
  return (
    <Checkbox
      aria-label={label}
      checked={checked === true}
      indeterminate={checked === 'indeterminate'}
      onCheckedChange={toggle}
      className="border-muted-foreground/45 bg-background align-middle"
    />
  )
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  pageSize,
  page,
  total,
  onPageChange,
  selection,
  onSelectionChange,
  rowLabel,
  isLoading = false,
  isError = false,
  onRetry,
  emptyText = '暂无数据',
  testId = 'data-table',
  className,
}: DataTableProps<TData>) {
  const [localPage, setLocalPage] = React.useState(1)
  const [localSelection, setLocalSelection] = React.useState<RowSelectionState>({})
  const rowSelection = selection ?? localSelection
  const selectable = !!onSelectionChange || !!selection
  const paginated = pageSize !== undefined && pageSize >= 1
  const serverPaginated = paginated && total !== undefined
  const totalCount = serverPaginated ? Math.max(0, Math.floor(total)) : data.length
  const size = paginated ? Math.floor(pageSize) : Math.max(1, data.length)
  const pages = Math.max(1, Math.ceil(totalCount / size))
  const current = Math.max(1, Math.min(page ?? localPage, pages))
  function changePage(next: number) {
    setLocalPage(next)
    onPageChange?.(next)
  }

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    getRowId,
    rowCount: serverPaginated ? totalCount : undefined,
    state: { pagination: { pageIndex: current - 1, pageSize: size }, rowSelection },
    autoResetPageIndex: false,
    onRowSelectionChange: (update) => {
      const next = typeof update === 'function' ? update(rowSelection) : update
      setLocalSelection(next)
      onSelectionChange?.(next)
    },
    onPaginationChange: (update) => {
      const next =
        typeof update === 'function' ? update({ pageIndex: current - 1, pageSize: size }) : update
      changePage(next.pageIndex + 1)
    },
    manualPagination: !paginated || serverPaginated,
  })
  const span = table.getVisibleLeafColumns().length + Number(selectable)

  if (isError) {
    return (
      <div
        data-testid={`${testId}-error`}
        className="rounded-md border border-destructive/40 bg-muted p-6 text-center text-sm"
      >
        <p className="text-destructive">数据加载失败</p>
        {onRetry && (
          <Button
            size="sm"
            type="button"
            data-testid={`${testId}-retry`}
            onClick={onRetry}
            className="mt-3 text-xs"
          >
            重新加载
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      data-testid={testId}
      aria-busy={isLoading}
      className={cn('min-w-0 rounded-lg border', className)}
    >
      <Table
        containerClassName="rounded-[inherit]"
        className="w-full border-collapse text-left text-sm"
      >
        <TableHeader className="bg-muted/60 text-[13px] whitespace-nowrap text-muted-foreground">
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="border-b border-border">
              {selectable && (
                <TableHead className="w-8 pl-4">
                  {hg.depth === 0 && !isLoading && data.length > 0 && (
                    <SelectBox
                      label="全选当前页"
                      checked={
                        table.getIsSomePageRowsSelected()
                          ? 'indeterminate'
                          : table.getIsAllPageRowsSelected()
                      }
                      toggle={() => table.toggleAllPageRowsSelected()}
                    />
                  )}
                </TableHead>
              )}
              {hg.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className="px-4 py-2.5 font-medium"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow data-testid={`${testId}-loading`}>
              <TableCell colSpan={span} className="px-4 py-8 text-center text-muted-foreground">
                <Loading />
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow data-testid={`${testId}-empty`}>
              <TableCell colSpan={span} className="px-4 py-8 text-center text-muted-foreground">
                {emptyText}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                aria-selected={selectable ? row.getIsSelected() : undefined}
                className="border-b last:border-b-0 hover:bg-muted/40 aria-selected:bg-primary/5"
              >
                {selectable && (
                  <TableCell className="pl-4">
                    <SelectBox
                      label={`选择${rowLabel?.(row.original) ?? `第 ${row.index + 1} 行`}`}
                      checked={row.getIsSelected()}
                      toggle={() => row.toggleSelected()}
                    />
                  </TableCell>
                )}
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-2.5 whitespace-normal">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {paginated ? (
        <nav
          aria-label="表格分页"
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-[13px]"
        >
          <span aria-live="polite" className="text-muted-foreground">
            共 {totalCount} 条
          </span>
          <div className="flex items-center gap-1 tabular-nums">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              aria-label="上一页"
              disabled={current <= 1 || isLoading}
              onClick={() => changePage(current - 1)}
            >
              <ChevronLeft />
            </Button>
            {Array.from({ length: Math.min(pages, 5) }, (_, index) => {
              const number = Math.max(1, Math.min(current - 2, pages - 4)) + index
              return (
                <Button
                  type="button"
                  key={number}
                  variant={number === current ? 'outline' : 'ghost'}
                  aria-current={number === current ? 'page' : undefined}
                  aria-label={`第 ${number} 页`}
                  size="icon"
                  disabled={isLoading}
                  className="size-7 text-xs aria-[current=page]:border-primary/40 aria-[current=page]:bg-primary/5 aria-[current=page]:text-primary"
                  onClick={() => changePage(number)}
                >
                  {number}
                </Button>
              )
            })}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              aria-label="下一页"
              disabled={current >= pages || isLoading}
              onClick={() => changePage(current + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  )
}
