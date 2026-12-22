import * as React from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Square,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useBoolean } from '@registry/react/hooks/use-boolean'
import { useCountdown } from '@registry/react/hooks/use-countdown'
import { useLoading } from '@registry/react/hooks/use-loading'
import { usePermission } from '@registry/react/hooks/use-permission'
import { useTable } from '@registry/react/hooks/use-table'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

const services = [
  ['身份认证', 'auth', 32],
  ['消息推送', 'push', 86],
  ['文件存储', 'storage', 45],
  ['全文搜索', 'search', 63],
  ['消息队列', 'queue', 12],
  ['日志采集', 'logs', 24],
  ['任务调度', 'scheduler', 37],
  ['权限管理', 'access', 18],
  ['网关', 'gateway', 8],
] as const

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function TableDemo() {
  const table = useTable({
    initialParams: { keyword: '' },
    initialPageSize: 3,
    async request({ params, page, pageSize }) {
      const keyword = params.keyword.trim().toLowerCase()
      // 模拟不响应取消信号的接口，快速连续输入时旧结果会更晚返回。
      await delay(keyword.length === 1 ? 800 : 250)
      const matches = services.filter(
        ([name, id]) => name.includes(keyword) || id.includes(keyword),
      )
      const offset = (page - 1) * pageSize
      return { items: matches.slice(offset, offset + pageSize), count: matches.length }
    },
    transform: (response) => ({ data: response.items, total: response.count }),
  })

  return (
    <div data-testid="use-table" className="space-y-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <label className="flex h-8 min-w-0 max-w-72 flex-1 items-center gap-2 rounded-md border px-2.5 focus-within:ring-2 focus-within:ring-ring/50">
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <Input
            type="search"
            aria-label="搜索服务"
            placeholder="搜索服务名称或标识"
            className="w-full min-w-0 bg-transparent outline-none"
            value={table.params.keyword}
            onChange={(event) => table.setParams({ keyword: event.target.value })}
          />
        </label>
        <Button size="sm" variant="outline" disabled={table.loading} onClick={table.refresh}>
          <RefreshCw aria-hidden />
          刷新
        </Button>
      </div>
      <div className="overflow-x-auto rounded-md border">
        <Table
          aria-label="服务响应时间"
          aria-busy={table.loading}
          className="w-full whitespace-nowrap text-left"
        >
          <TableHeader className="bg-muted/60 text-xs text-muted-foreground">
            <TableRow>
              <TableHead className="px-3 py-2 font-medium">服务</TableHead>
              <TableHead className="px-3 py-2 font-medium">标识</TableHead>
              <TableHead className="px-3 py-2 text-right font-medium">响应时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.loading || table.data.length === 0 ? (
              <TableRow className="border-t">
                <TableCell colSpan={3} className="h-30 text-center text-muted-foreground">
                  {table.loading ? <Loading /> : (table.error?.message ?? '暂无匹配的服务')}
                </TableCell>
              </TableRow>
            ) : (
              table.data.map(([name, id, latency]) => (
                <TableRow key={id} className="h-10 border-t">
                  <TableCell className="px-3">{name}</TableCell>
                  <TableCell className="px-3 font-mono text-xs text-muted-foreground">
                    {id}
                  </TableCell>
                  <TableCell className="px-3 text-right tabular-nums">{latency} ms</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Select
          items={[3, 5, 10].map((size) => ({ value: String(size), label: `每页 ${size} 条` }))}
          value={String(table.pageSize)}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger aria-label="每页条数" size="sm" className="text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[3, 5, 10].map((size) => (
              <SelectItem key={size} value={String(size)}>
                每页 {size} 条
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 tabular-nums">
          <span role="status" className="text-muted-foreground">
            共 {table.total} 条
          </span>
          <Button
            size="icon"
            variant="outline"
            aria-label="上一页"
            className="size-8"
            disabled={table.page <= 1}
            onClick={() => table.setPage(table.page - 1)}
          >
            <ChevronLeft />
          </Button>
          {table.page} / {Math.max(1, table.pageCount)}
          <Button
            size="icon"
            variant="outline"
            aria-label="下一页"
            className="size-8"
            disabled={table.page >= table.pageCount}
            onClick={() => table.setPage(table.page + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  )
}

const timerLabels = {
  idle: '等待开始',
  running: '倒计时中',
  paused: '已暂停',
  stopped: '已停止',
  completed: '计时结束',
}

function CountdownDemo() {
  const duration = 10
  const timer = useCountdown(duration)
  const paused = timer.status === 'paused'
  return (
    <div data-testid="use-countdown" className="mx-auto max-w-sm space-y-4 py-2">
      <div className="flex items-baseline justify-between">
        <span role="timer" className="font-mono text-4xl font-medium tracking-tight">
          00:{String(timer.remaining).padStart(2, '0')}
        </span>
        <span role="status" className="text-sm text-muted-foreground">
          {timerLabels[timer.status]}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary motion-safe:transition-[width]"
          style={{ width: `${(timer.remaining / duration) * 100}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {timer.isCounting ? (
          <Button size="sm" onClick={timer.pause}>
            <Pause aria-hidden />
            暂停
          </Button>
        ) : (
          <Button size="sm" onClick={() => (paused ? timer.resume() : timer.start())}>
            <Play aria-hidden />
            {paused ? '继续' : '开始'}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={timer.stop}
          disabled={!timer.isCounting && !paused}
        >
          <Square aria-hidden />
          停止
        </Button>
        <Button size="sm" variant="ghost" onClick={timer.reset}>
          <RotateCcw aria-hidden />
          重置
        </Button>
      </div>
    </div>
  )
}

const roles = {
  访客: ['read'],
  编辑: ['read', 'edit'],
  管理员: ['read', 'edit', 'publish'],
}

function PermissionDemo() {
  const [role, setRole] = React.useState<keyof typeof roles>('编辑')
  const [revision, setRevision] = React.useState(1)
  const [published, setPublished] = React.useState(0)
  const { hasPermission } = usePermission(roles[role])
  const canWrite = hasPermission(['edit', 'publish'])
  const canPublish = hasPermission(['edit', 'publish'], 'all')
  const roleKeys = Object.keys(roles).filter((name): name is keyof typeof roles => name in roles)

  return (
    <div data-testid="use-permission" className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <ShieldCheck aria-hidden className="size-4" />
          当前角色
        </span>
        <div role="group" aria-label="切换角色" className="inline-flex rounded-lg bg-muted p-1">
          {roleKeys.map((name) => (
            <Button
              key={name}
              size="sm"
              variant="ghost"
              aria-pressed={role === name}
              className="h-7 px-2.5 text-xs aria-pressed:bg-background aria-pressed:shadow-sm"
              onClick={() => setRole(name)}
            >
              {name}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div>
          <p className="font-medium">产品更新日志</p>
          <p role="status" className="mt-1 text-xs text-muted-foreground">
            当前版本 v{revision} · {published ? `已发布 v${published}` : '尚未发布'}
          </p>
        </div>
        {canWrite ? (
          <div className="flex flex-wrap gap-2">
            {hasPermission('edit') && (
              <Button size="sm" variant="outline" onClick={() => setRevision((value) => value + 1)}>
                保存新版本
              </Button>
            )}
            {canPublish && (
              <Button
                size="sm"
                disabled={revision === published}
                onClick={() => setPublished(revision)}
              >
                发布
              </Button>
            )}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">仅可查看</span>
        )}
      </div>
    </div>
  )
}

function BooleanDemo() {
  const details = useBoolean()
  const id = React.useId()
  return (
    <div data-testid="use-boolean" className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium">GET</span>
          <code>/api/health</code>
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-controls={id}
          aria-expanded={details.value}
          onClick={details.toggle}
        >
          {details.value ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
          {details.value ? '收起响应' : '查看响应'}
        </Button>
      </div>
      <div id={id} hidden={!details.value} className="rounded-md bg-muted/60 p-3">
        <div className="mb-2 flex items-center justify-between border-b pb-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1">
            <Check aria-hidden className="size-4" />
            200 OK
          </span>
          <span className="text-muted-foreground">26 ms</span>
        </div>
        <pre className="overflow-x-auto text-xs leading-5">
          {JSON.stringify({ status: 'ok', version: '1.4.2' }, null, 2)}
        </pre>
      </div>
    </div>
  )
}

function LoadingDemo() {
  const { loading, pending, run } = useLoading()
  const [message, setMessage] = React.useState('等待同步')
  const [failed, setFailed] = React.useState(false)

  async function sync(simulateError: boolean) {
    setFailed(false)
    try {
      await Promise.all([
        run(() => delay(900)),
        run(async () => {
          await delay(1800)
          if (simulateError) throw new Error('同步失败，请重试')
        }),
      ])
      setMessage('成员和权限已同步')
    } catch (error) {
      setFailed(true)
      setMessage(error instanceof Error ? error.message : '同步失败')
    }
  }

  return (
    <div
      data-testid="use-loading"
      className="flex flex-wrap items-center justify-between gap-4 text-sm"
    >
      <div>
        <p className="font-medium">团队数据同步</p>
        <p
          role="status"
          className={cn(
            'mt-1 flex items-center gap-1.5 text-xs text-muted-foreground',
            failed && 'text-destructive',
          )}
        >
          {loading && <Loading iconOnly className="size-3.5" />}
          {failed && <CircleAlert aria-hidden className="size-3.5" />}
          {loading ? `正在同步，剩余 ${pending} 个任务` : message}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={loading} onClick={() => sync(true)}>
          模拟失败
        </Button>
        <Button size="sm" disabled={loading} onClick={() => sync(false)}>
          {failed ? '重试' : '同步数据'}
        </Button>
      </div>
    </div>
  )
}

const demos = [TableDemo, CountdownDemo, PermissionDemo, BooleanDemo, LoadingDemo]

export function HooksDemo({ id }: { id: number }) {
  const Demo = demos[id - 26]
  return Demo ? <Demo /> : null
}
