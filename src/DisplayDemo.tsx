import * as React from 'react'
import { ArrowLeft, Check, Eye, MousePointerClick, RotateCcw, Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ExceptionPage } from '@registry/react/blocks/exception-page'
import { defaultDisplaySettings, SettingsDrawer } from '@registry/react/blocks/settings-drawer'
import { AppLoading } from '@registry/react/ui/app-loading'
import { Chart } from '@registry/react/ui/chart'
import { ColorPicker } from '@registry/react/ui/color-picker'
import { CountTo } from '@registry/react/ui/count-to'
import { StatisticCard } from '@registry/react/ui/statistic-card'

function Options<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1"
    >
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={option === value}
          className="h-7 px-2.5 text-xs text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
          onClick={() => onChange(option)}
        >
          {option}
        </Button>
      ))}
    </div>
  )
}

function ColorDemo() {
  const [color, setColor] = React.useState('#4f46e5')
  return (
    <div className="@container">
      <div className="grid items-center gap-6 @md:grid-cols-[minmax(0,1fr)_11rem]">
        <ColorPicker className="mx-auto w-full max-w-72" value={color} onValueChange={setColor} />
        <div className="overflow-hidden rounded-lg border">
          <div className="h-20" style={{ backgroundColor: color }} />
          <div className="flex h-7" aria-hidden>
            {[80, 60, 40, 20].map((opacity) => (
              <span
                key={opacity}
                className="flex-1"
                style={{ backgroundColor: color, opacity: opacity / 100 }}
              />
            ))}
          </div>
          <output className="block px-3 py-2 font-mono text-xs uppercase">{color}</output>
        </div>
      </div>
    </div>
  )
}

function SettingsDemo() {
  const [settings, setSettings] = React.useState(defaultDisplaySettings)
  const [systemDark, setSystemDark] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  const dark = settings.theme === 'system' ? systemDark : settings.theme === 'dark'
  const sidebar = settings.layout === 'sidebar'
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">工作台预览</span>
        <SettingsDrawer value={settings} onValueChange={setSettings} />
      </div>
      <div
        data-testid="settings-preview"
        className={cn(
          'flex overflow-hidden rounded-lg border text-xs',
          dark
            ? 'border-zinc-700 bg-zinc-950 text-zinc-100'
            : 'border-zinc-200 bg-white text-zinc-900',
          !sidebar && 'flex-col',
        )}
      >
        <div
          className={cn(
            'flex flex-wrap gap-1 bg-current/5 p-2',
            sidebar && 'w-1/4 min-w-16 flex-col',
          )}
        >
          {['概览', '分析', '成员'].map((item, i) => (
            <span
              key={item}
              className={cn('rounded px-2 py-1.5', i === 0 && 'bg-indigo-600 text-white')}
            >
              {item}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          {settings.showTabs && (
            <div className="flex gap-3 border-b border-current/10 px-3">
              <span className="border-b-2 border-indigo-500 py-2">概览</span>
              <span className="py-2 opacity-65">成员</span>
            </div>
          )}
          <dl className="px-3">
            {['访问量', '访客数', '新成员'].map((item, index) => (
              <div
                key={item}
                className={cn(
                  'flex flex-wrap justify-between gap-1 border-current/10 not-last:border-b',
                  settings.compact ? 'py-2' : 'py-4',
                )}
              >
                <dt>{item}</dt>
                <dd className="font-mono">{['18,420', '6,052', '416'][index]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}

function CountDemo() {
  const [mode, setMode] = React.useState('金额')
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <Options
        label="数值格式"
        options={['金额', '数量', '百分比']}
        value={mode}
        onChange={setMode}
      />
      <CountTo
        key={mode + run}
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
        endValue={mode === '金额' ? 128460.75 : mode === '数量' ? 2358012 : 87.6}
        prefix={mode === '金额' ? '¥' : ''}
        suffix={mode === '百分比' ? '%' : ''}
        decimals={mode === '金额' ? 2 : mode === '数量' ? 0 : 1}
        duration={1800}
      />
      <Button variant="outline" size="sm" onClick={() => setRun(run + 1)}>
        <RotateCcw />
        重播
      </Button>
    </div>
  )
}

function StatisticsDemo() {
  const [range, setRange] = React.useState('本周')
  const weekly = range === '本周'
  const comparison = weekly ? '较上周' : '较上月'
  return (
    <div className="@container space-y-4">
      <Options label="统计周期" options={['本周', '本月']} value={range} onChange={setRange} />
      <div className="grid gap-3 @lg:grid-cols-3">
        <StatisticCard
          title="浏览量"
          value={weekly ? '46,520' : '189,234'}
          icon={<Eye />}
          change={weekly ? 12.4 : 18.7}
          comparison={comparison}
        />
        <StatisticCard
          title="独立访客"
          value={weekly ? '8,214' : '32,760'}
          icon={<Users />}
          change={weekly ? 6.2 : -2.4}
          comparison={comparison}
        />
        <StatisticCard
          title="点击率"
          value={weekly ? '4.26%' : '4.81%'}
          icon={<MousePointerClick />}
          change={weekly ? -3.5 : 4.9}
          comparison={comparison}
        />
      </div>
    </div>
  )
}

function ExceptionDemo() {
  const [status, setStatus] = React.useState<403 | 404 | 500>(404)
  const [home, setHome] = React.useState(false)
  return (
    <div className="text-center">
      <Options
        label="错误代码"
        options={[403, 404, 500] as const}
        value={status}
        onChange={(next) => {
          setStatus(next)
          setHome(false)
        }}
      />
      {home ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-4">
          <Check className="size-7 text-emerald-600" />
          <h2 className="font-medium">已回到工作台首页</h2>
          <Button variant="outline" size="sm" onClick={() => setHome(false)}>
            返回异常页
          </Button>
        </div>
      ) : (
        <ExceptionPage
          status={status}
          actions={
            <Button size="sm" onClick={() => setHome(true)}>
              <ArrowLeft />
              回到首页
            </Button>
          }
        />
      )}
    </div>
  )
}

function LoadingDemo() {
  return <AppLoading fullscreen={false} className="min-h-40 rounded-lg border border-dashed" />
}

const visits = [
  1810, 2150, 1960, 2530, 2610, 1730, 1520, 2240, 2730, 2450, 2680, 3090, 2050, 1820, 2760, 2980,
  2410, 3200, 3710, 2420, 2240, 3280, 2960, 3150, 3950, 2890, 2410, 3390, 3690, 4210,
].map((desktop, i) => ({
  day: '6/' + (i + 1),
  desktop,
  mobile: Math.round(desktop * 0.54 + 250 * Math.sin(i * 1.6) + i * 12),
}))

function ChartDemo() {
  const [range, setRange] = React.useState('近 30 天')
  const data = visits.slice(range === '近 7 天' ? -7 : -30)
  const total = data.reduce((sum, item) => sum + item.desktop + item.mobile, 0)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs text-muted-foreground">总访问量</h3>
          <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {total.toLocaleString('zh-CN')}
          </div>
        </div>
        <Options
          label="时间范围"
          options={['近 7 天', '近 30 天']}
          value={range}
          onChange={setRange}
        />
      </div>
      <Chart
        label={range + '各终端访问趋势'}
        data={data}
        xKey="day"
        series={[
          { key: 'desktop', label: '桌面端', color: 'var(--chart-1, var(--primary))' },
          { key: 'mobile', label: '移动端', color: 'var(--chart-2, #0d9488)' },
        ]}
      />
    </div>
  )
}

const demos: Record<number, React.ComponentType> = {
  19: ColorDemo,
  20: SettingsDemo,
  21: CountDemo,
  22: StatisticsDemo,
  23: ExceptionDemo,
  24: LoadingDemo,
  25: ChartDemo,
}

export function DisplayDemo({ id }: { id: number }) {
  const Demo = demos[id]
  return Demo ? <Demo /> : null
}
