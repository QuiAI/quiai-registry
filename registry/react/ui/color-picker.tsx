'use client'

import * as React from 'react'
import { Check, Pipette } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'

const palette = [
  '#2563eb',
  '#4f46e5',
  '#9333ea',
  '#db2777',
  '#e11d48',
  '#ea580c',
  '#ca8a04',
  '#65a30d',
  '#059669',
  '#0d9488',
  '#0891b2',
  '#475569',
]

function normalizeHex(input: string) {
  const hex = input.trim().replace(/^#/, '').toLowerCase()
  if (/^[a-f0-9]{3}$/.test(hex)) return '#' + hex.replace(/./g, '$&$&')
  return /^[a-f0-9]{6}$/.test(hex) ? '#' + hex : undefined
}

export interface ColorPickerProps {
  value?: string
  defaultValue?: string
  onValueChange?: (hex: string) => void
  presets?: readonly string[]
  label?: string
  disabled?: boolean
  className?: string
}

export function ColorPicker({
  value,
  defaultValue = '#2563eb',
  onValueChange,
  presets = palette,
  label = '主题色',
  disabled,
  className,
}: ColorPickerProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string>()
  const selected = normalizeHex(value ?? internal) ?? '#2563eb'
  const colors = [...new Set(presets.map(normalizeHex).filter((color) => color !== undefined))]
  const invalid = draft !== undefined && !normalizeHex(draft)
  const errorId = React.useId()

  function select(hex: string) {
    setDraft(undefined)
    if (value === undefined) setInternal(hex)
    if (selected !== hex) onValueChange?.(hex)
  }

  function commit() {
    if (draft === undefined) return
    const hex = normalizeHex(draft)
    if (hex) select(hex)
  }

  return (
    <fieldset
      data-testid="color-picker"
      disabled={disabled}
      className={cn('@container flex min-w-0 flex-col gap-3 disabled:opacity-50', className)}
    >
      <legend className="mb-3 text-sm font-medium">{label}</legend>
      {colors.length > 0 && (
        <div className="grid grid-cols-4 gap-2 @min-[220px]:grid-cols-6 @min-[480px]:grid-cols-12">
          {colors.map((color) => (
            <button
              type="button"
              key={color}
              aria-label={color}
              aria-pressed={selected === color}
              title={color}
              onClick={() => select(color)}
              style={{ backgroundColor: color }}
              className="grid h-8 place-items-center rounded-md border border-black/10 outline-offset-2 focus-visible:outline-2 aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
            >
              {selected === color && (
                <Check aria-hidden className="size-4 rounded-full bg-black/50 p-0.5 text-white" />
              )}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 rounded-md border bg-background px-2 focus-within:ring-2 focus-within:ring-ring/50">
        <span
          className="size-5 shrink-0 rounded border border-black/10"
          style={{ backgroundColor: selected }}
        />
        <Input
          unstyled
          aria-label="十六进制颜色"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className="h-9 min-w-0 flex-1 font-mono text-sm uppercase outline-none"
          spellCheck={false}
          value={draft ?? selected}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit()
            } else if (event.key === 'Escape' && draft !== undefined) {
              event.stopPropagation()
              setDraft(undefined)
            }
          }}
        />
        <label className="relative grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
          <Pipette aria-hidden className="size-4" />
          <input
            type="color"
            aria-label="自定义颜色"
            value={selected}
            onChange={(event) => select(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      {invalid && (
        <p id={errorId} className="text-xs text-destructive">
          请输入 3 位或 6 位十六进制颜色
        </p>
      )}
    </fieldset>
  )
}
