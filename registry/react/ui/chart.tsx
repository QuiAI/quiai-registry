'use client'

import * as React from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type DataKey,
} from 'recharts'

import { cn } from '@/lib/utils'

export interface ChartSeries<T extends object> {
  key: Extract<DataKey<T, number>, string>
  label: string
  color: string
}

export interface ChartProps<T extends object> {
  data: readonly T[]
  xKey: Extract<DataKey<T, string | number>, string>
  series: readonly ChartSeries<T>[]
  label: string
  height?: number
  formatValue?: (value: number) => string
  className?: string
}

const compact = new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 1 })

interface ChartTooltipContentProps {
  active?: boolean
  payload?: ReadonlyArray<{
    dataKey?: string | number
    color?: string
    name?: string | number
    value?: unknown
  }>
  label?: string | number
  formatValue?: (value: number) => string
}

function ChartTooltipContent({
  active: hovered,
  payload,
  label: tickLabel,
  formatValue = (value) => value.toLocaleString('zh-CN'),
}: ChartTooltipContentProps) {
  if (!hovered || !payload?.length) return null
  return (
    <div className="flex min-w-36 flex-col gap-2 rounded-md border bg-background p-3 text-foreground shadow-md">
      <div className="font-medium">{tickLabel}</div>
      {payload.map((entry) => (
        <div key={String(entry.dataKey)} className="flex items-center gap-2">
          <span className="size-2 rounded-sm" style={{ backgroundColor: entry.color }} />
          <span className="mr-3 text-muted-foreground">{entry.name}</span>
          <span className="ml-auto font-mono">{formatValue(Number(entry.value))}</span>
        </div>
      ))}
    </div>
  )
}

export function Chart<T extends object>({
  data,
  xKey,
  series,
  label,
  height = 240,
  formatValue = (value) => value.toLocaleString('zh-CN'),
  className,
}: ChartProps<T>) {
  const id = React.useId().replace(/:/g, '')
  const [hidden, setHidden] = React.useState<string[]>([])
  const active = series.filter((item) => !hidden.includes(item.key))
  const visible = active.length ? active : series

  function toggle(key: string) {
    if (!active.length) {
      setHidden([key])
    } else if (hidden.includes(key)) {
      setHidden(hidden.filter((item) => item !== key))
    } else {
      setHidden([...hidden, key])
    }
  }

  return (
    <figure
      data-testid="chart"
      aria-label={label}
      className={cn('flex min-w-0 flex-col gap-3 text-xs', className)}
    >
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {series.map((item) => {
          const pressed = visible.includes(item)
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={pressed}
              disabled={pressed && visible.length === 1}
              onClick={() => toggle(item.key)}
              className="flex items-center gap-2 rounded py-1 outline-offset-2 focus-visible:outline-2 aria-[pressed=false]:text-muted-foreground aria-[pressed=false]:line-through"
            >
              <span
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: pressed ? item.color : 'var(--muted-foreground)' }}
              />
              {item.label}
            </button>
          )
        })}
      </div>
      {data.length && visible.length ? (
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart
            data={data}
            title={label}
            accessibilityLayer
            margin={{ top: 8, right: 14, left: 0, bottom: 0 }}
          >
            <defs>
              {visible.map(({ key, color }, index) => (
                <linearGradient key={key} id={id + '-' + index} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.015} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
            <XAxis
              dataKey={xKey}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={18}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickMargin={6}
              width={46}
              tickCount={5}
              tickFormatter={(value) => compact.format(value)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '3 3' }}
              content={<ChartTooltipContent formatValue={formatValue} />}
            />
            {visible.map(({ key, color, label: seriesLabel }, index) => (
              <Area
                key={key}
                dataKey={key}
                name={seriesLabel}
                type="monotone"
                fill={'url(#' + id + '-' + index + ')'}
                fillOpacity={1}
                stroke={color}
                strokeWidth={2}
                dot={data.length === 1}
                activeDot={{ r: 4, stroke: 'var(--background)' }}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="grid place-items-center text-muted-foreground" style={{ height }}>
          暂无数据
        </div>
      )}
    </figure>
  )
}
