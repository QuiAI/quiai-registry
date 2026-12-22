'use client'

import * as React from 'react'
import {
  Copy,
  Monitor,
  Moon,
  PanelLeft,
  PanelTop,
  RotateCcw,
  Settings2,
  Sun,
  X,
} from 'lucide-react'
import { Dialog } from '@base-ui/react/dialog'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Radio } from '@base-ui/react/radio'
import { Switch } from '@base-ui/react/switch'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface DisplaySettings {
  theme: 'light' | 'dark' | 'system'
  layout: 'sidebar' | 'top'
  compact: boolean
  showTabs: boolean
}

export const defaultDisplaySettings: DisplaySettings = {
  theme: 'system',
  layout: 'sidebar',
  compact: false,
  showTabs: true,
}

export interface SettingsDrawerProps {
  value: DisplaySettings
  onValueChange: (settings: DisplaySettings) => void
  defaults?: DisplaySettings
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const groups = [
  {
    field: 'theme',
    title: '外观',
    items: [
      { value: 'light', label: '浅色', icon: Sun },
      { value: 'dark', label: '深色', icon: Moon },
      { value: 'system', label: '系统', icon: Monitor },
    ],
  },
  {
    field: 'layout',
    title: '导航布局',
    items: [
      { value: 'sidebar', label: '侧边导航', icon: PanelLeft },
      { value: 'top', label: '顶部导航', icon: PanelTop },
    ],
  },
] as const

const switches = [
  { field: 'showTabs', label: '显示页签栏' },
  { field: 'compact', label: '紧凑模式' },
] as const

export function SettingsDrawer({
  value,
  onValueChange,
  defaults = defaultDisplaySettings,
  trigger,
  open,
  onOpenChange,
  className,
}: SettingsDrawerProps) {
  const [copyStatus, setCopyStatus] = React.useState('')
  const config = JSON.stringify(value, null, 2)
  const id = React.useId()

  async function copy() {
    try {
      await navigator.clipboard.writeText(config)
      setCopyStatus('已复制配置')
    } catch {
      setCopyStatus('复制失败，请手动复制')
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setCopyStatus('')
        onOpenChange?.(next)
      }}
    >
      <Dialog.Trigger
        render={
          trigger ?? (
            <Button type="button" variant="outline" size="sm">
              <Settings2 />
              界面设置
            </Button>
          )
        }
      />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35" />
        <Dialog.Popup
          data-testid="settings-drawer"
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l bg-background text-foreground shadow-xl outline-none',
            className,
          )}
        >
          <header className="flex items-start justify-between gap-3 border-b p-5">
            <div>
              <Dialog.Title className="text-base font-semibold">界面设置</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                更改即时生效，可复制当前配置。
              </Dialog.Description>
            </div>
            <Dialog.Close
              render={
                <Button type="button" variant="ghost" size="icon" aria-label="关闭设置">
                  <X />
                </Button>
              }
            />
          </header>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 text-sm">
            {groups.map(({ field, title, items }) => (
              <fieldset key={field}>
                <legend className="mb-2 font-medium">{title}</legend>
                <RadioGroup
                  aria-label={title}
                  value={value[field]}
                  onValueChange={(next) => onValueChange({ ...value, [field]: next })}
                  className="flex gap-2"
                >
                  {items.map(({ value: option, label, icon: Icon }) => (
                    <Radio.Root
                      key={option}
                      value={option}
                      className="flex flex-1 flex-col items-center gap-2 rounded-md border p-3 text-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-checked:border-primary data-checked:bg-muted"
                    >
                      <Icon aria-hidden className="size-5" />
                      {label}
                    </Radio.Root>
                  ))}
                </RadioGroup>
              </fieldset>
            ))}
            <div className="space-y-4 border-t pt-5">
              {switches.map(({ field, label }) => (
                <div key={field} className="flex items-center justify-between">
                  <label htmlFor={id + field}>{label}</label>
                  <Switch.Root
                    id={id + field}
                    checked={value[field]}
                    onCheckedChange={(checked) => onValueChange({ ...value, [field]: checked })}
                    className="flex h-5 w-9 items-center rounded-full bg-muted-foreground/35 px-0.5 focus-visible:ring-2 focus-visible:ring-ring data-checked:bg-primary"
                  >
                    <Switch.Thumb className="size-4 rounded-full bg-background shadow-sm motion-safe:transition-transform data-checked:translate-x-4" />
                  </Switch.Root>
                </div>
              ))}
            </div>
            <pre className="overflow-auto rounded-md bg-muted p-3 text-xs leading-5" tabIndex={0}>
              {config}
            </pre>
            <p role="status" className="text-xs text-muted-foreground">
              {copyStatus}
            </p>
          </div>
          <footer className="flex justify-between gap-2 border-t p-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onValueChange({ ...defaults })}
            >
              <RotateCcw />
              重置
            </Button>
            <Button type="button" size="sm" onClick={copy}>
              <Copy />
              复制配置
            </Button>
          </footer>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
