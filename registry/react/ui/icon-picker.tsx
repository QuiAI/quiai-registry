'use client'

import * as React from 'react'
import {
  Bell,
  Bookmark,
  Box,
  Calendar,
  ChartColumn,
  Check,
  ChevronDown,
  CircleUser,
  Clock,
  Cloud,
  Code,
  Database,
  Download,
  FileText,
  Folder,
  Globe,
  Heart,
  House,
  Image,
  LayoutDashboard,
  Lock,
  Mail,
  MessageSquare,
  Palette,
  Pencil,
  Plus,
  Search,
  Settings,
  Shield,
  Star,
  Trash2,
  Upload,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Popover } from '@base-ui/react/popover'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface IconOption {
  value: string
  icon: LucideIcon
  label: string
}

export const defaultIconOptions: IconOption[] = [
  { value: 'house', icon: House, label: '首页' },
  { value: 'layout-dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { value: 'chart-column', icon: ChartColumn, label: '统计图表' },
  { value: 'folder', icon: Folder, label: '文件夹' },
  { value: 'file-text', icon: FileText, label: '文档' },
  { value: 'box', icon: Box, label: '组件' },
  { value: 'circle-user', icon: CircleUser, label: '用户' },
  { value: 'users', icon: Users, label: '团队' },
  { value: 'mail', icon: Mail, label: '邮件' },
  { value: 'message-square', icon: MessageSquare, label: '消息' },
  { value: 'bell', icon: Bell, label: '通知' },
  { value: 'calendar', icon: Calendar, label: '日历' },
  { value: 'clock', icon: Clock, label: '时间' },
  { value: 'heart', icon: Heart, label: '喜欢' },
  { value: 'star', icon: Star, label: '收藏' },
  { value: 'bookmark', icon: Bookmark, label: '书签' },
  { value: 'image', icon: Image, label: '图片' },
  { value: 'palette', icon: Palette, label: '主题色板' },
  { value: 'settings', icon: Settings, label: '设置' },
  { value: 'shield', icon: Shield, label: '安全' },
  { value: 'lock', icon: Lock, label: '锁定' },
  { value: 'globe', icon: Globe, label: '语言' },
  { value: 'cloud', icon: Cloud, label: '云端' },
  { value: 'database', icon: Database, label: '数据库' },
  { value: 'code', icon: Code, label: '代码' },
  { value: 'zap', icon: Zap, label: '闪电' },
  { value: 'upload', icon: Upload, label: '上传' },
  { value: 'download', icon: Download, label: '下载' },
  { value: 'plus', icon: Plus, label: '新增' },
  { value: 'pencil', icon: Pencil, label: '编辑' },
  { value: 'trash-2', icon: Trash2, label: '删除' },
  { value: 'search', icon: Search, label: '搜索' },
  { value: 'check', icon: Check, label: '完成' },
]

export interface IconPickerProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  options?: readonly IconOption[]
  disabled?: boolean
  placeholder?: string
  className?: string
}

function navigateGrid(event: React.KeyboardEvent<HTMLDivElement>) {
  const steps: Record<string, number> = { ArrowUp: -6, ArrowDown: 6, ArrowLeft: -1, ArrowRight: 1 }
  const step = steps[event.key]
  if (!step || !(event.target instanceof HTMLButtonElement)) return
  event.preventDefault()
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
  buttons[buttons.indexOf(event.target) + step]?.focus()
}

export function IconPicker({
  value,
  defaultValue = '',
  onValueChange,
  options = defaultIconOptions,
  disabled,
  placeholder = '选择图标',
  className,
}: IconPickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const gridRef = React.useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.value === (value ?? internalValue))
  const keyword = query.trim().toLowerCase()
  const matches = options.filter((option) =>
    `${option.label} ${option.value}`.toLowerCase().includes(keyword),
  )

  function changeOpen(next: boolean) {
    setOpen(next)
    if (!next) setQuery('')
  }

  function choose(next: string) {
    if (value === undefined) setInternalValue(next)
    onValueChange?.(next)
    changeOpen(false)
  }

  return (
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            data-testid="icon-picker"
            aria-label={selected ? `选择图标，当前为${selected.label}` : placeholder}
            className={cn('w-48 max-w-full justify-start text-sm font-normal', className)}
          >
            {selected ? (
              <>
                <selected.icon aria-hidden />
                <span className="truncate">{selected.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronDown className="ml-auto text-muted-foreground" aria-hidden />
          </Button>
        }
      />
      <Popover.Portal>
        <Popover.Positioner
          className="isolate z-50 outline-none"
          align="start"
          sideOffset={5}
          collisionPadding={10}
        >
          <Popover.Popup
            aria-label="选择图标"
            className="z-50 flex max-h-[var(--available-height)] w-72 max-w-[calc(100vw-1.25rem)] flex-col overflow-hidden rounded-lg border bg-background text-foreground shadow-md"
          >
            <label className="flex shrink-0 items-center gap-2 border-b px-3 focus-within:border-ring">
              <Search aria-hidden className="size-4 text-muted-foreground" />
              <input
                type="search"
                aria-label="搜索图标"
                placeholder="搜索图标名称"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing || !matches[0]) return
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    choose(matches[0].value)
                  } else if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    gridRef.current?.querySelector('button')?.focus()
                  }
                }}
              />
            </label>
            {matches.length ? (
              <div
                ref={gridRef}
                className="grid grid-cols-6 gap-1 overflow-y-auto p-2"
                onKeyDown={navigateGrid}
              >
                {matches.map(({ value: key, icon: Icon, label }) => (
                  <Button
                    type="button"
                    key={key}
                    variant="ghost"
                    size="icon"
                    title={`${label} · ${key}`}
                    aria-label={label}
                    aria-pressed={selected?.value === key}
                    className="aspect-square h-auto w-full focus-visible:ring-inset aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                    onClick={() => choose(key)}
                  >
                    <Icon className="size-4.5" aria-hidden />
                  </Button>
                ))}
              </div>
            ) : (
              <p role="status" className="py-8 text-center text-sm text-muted-foreground">
                未找到图标
              </p>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
