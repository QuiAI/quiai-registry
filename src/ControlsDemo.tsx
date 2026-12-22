import * as React from 'react'
import {
  ArrowRightLeft,
  Check,
  FileText,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Star,
  UserRound,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { FullscreenButton } from '@registry/react/ui/fullscreen-button'
import { IconButton } from '@registry/react/ui/icon-button'
import { IconPicker, defaultIconOptions } from '@registry/react/ui/icon-picker'
import { LoadingEmptyWrapper } from '@registry/react/ui/loading-empty-wrapper'
import { NotificationCenter, type NotificationItem } from '@registry/react/ui/notification-center'
import { StatusBadge, type StatusConfig } from '@registry/react/ui/status-badge'
import { UserMenu } from '@registry/react/ui/user-menu'

const states = ['有数据', '加载中', '空数据', '加载失败'] as const

function LoadingDemo() {
  const [state, setState] = React.useState<(typeof states)[number] | '重试'>('空数据')
  React.useEffect(() => {
    if (state !== '重试') return undefined
    const timer = window.setTimeout(() => setState('有数据'), 850)
    return () => window.clearTimeout(timer)
  }, [state])

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap justify-center gap-1">
        {states.map((label) => {
          const active = state === label || (state === '重试' && label === '加载中')
          return (
            <Button
              key={label}
              size="sm"
              variant={active ? 'secondary' : 'ghost'}
              aria-pressed={active}
              className="text-xs"
              onClick={() => setState(label)}
            >
              {label}
            </Button>
          )
        })}
      </div>
      <LoadingEmptyWrapper
        loading={state === '加载中' || state === '重试'}
        empty={state === '空数据'}
        emptyText="暂无文档"
        error={state === '加载失败' ? '文档加载失败' : null}
        onRetry={() => setState('重试')}
        className="grid min-h-40 items-center rounded-lg border border-dashed"
      >
        <ul className="divide-y px-4 text-sm">
          {['组件接入指南', '界面设计规范', '版本更新记录'].map((title) => (
            <li key={title} className="flex items-center gap-2 py-3">
              <FileText className="size-4 text-muted-foreground" aria-hidden />
              {title}
            </li>
          ))}
        </ul>
      </LoadingEmptyWrapper>
    </div>
  )
}

function PickerDemo() {
  const [icon, setIcon] = React.useState('layout-dashboard')
  const current = defaultIconOptions.find((option) => option.value === icon)
  return (
    <div className="flex flex-wrap items-center justify-center gap-5 py-5">
      <div className="grid gap-2">
        <span className="text-xs text-muted-foreground">菜单图标</span>
        <IconPicker value={icon} onValueChange={setIcon} />
      </div>
      {current && (
        <div
          className="flex min-w-44 items-center gap-3 rounded-lg bg-muted/60 p-3"
          aria-live="polite"
        >
          <current.icon className="size-7" aria-hidden />
          <div className="grid gap-0.5">
            <span className="text-sm font-medium">{current.label}</span>
            <code className="text-xs text-muted-foreground">{icon}</code>
          </div>
        </div>
      )}
    </div>
  )
}

function ButtonsDemo() {
  const [zoom, setZoom] = React.useState(100)
  const [favorite, setFavorite] = React.useState(false)
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-5">
      <div className="flex items-center gap-1 rounded-lg border p-1">
        <IconButton label="缩小" size="sm" disabled={zoom <= 50} onClick={() => setZoom(zoom - 10)}>
          <Minus />
        </IconButton>
        <output className="w-12 text-center text-xs tabular-nums">{zoom}%</output>
        <IconButton
          label="放大"
          size="sm"
          disabled={zoom >= 200}
          onClick={() => setZoom(zoom + 10)}
        >
          <Plus />
        </IconButton>
        <span className="mx-1 h-4 w-px bg-border" />
        <IconButton label="重置缩放" size="sm" onClick={() => setZoom(100)}>
          <RotateCcw />
        </IconButton>
      </div>
      <IconButton
        label={favorite ? '取消收藏' : '收藏'}
        aria-pressed={favorite}
        variant="outline"
        size="lg"
        onClick={() => setFavorite(!favorite)}
      >
        <Star className={favorite ? 'fill-amber-400 text-amber-500' : undefined} />
      </IconButton>
    </div>
  )
}

const deploymentStates = {
  queued: { label: '排队中' },
  running: { label: '构建中', tone: 'info' },
  approval: { label: '待审批', tone: 'warning' },
  deployed: { label: '已发布', tone: 'success' },
  failed: { label: '发布失败', tone: 'danger' },
} satisfies Record<string, StatusConfig>

const messages: NotificationItem[] = [
  {
    id: 'release',
    title: '组件库更新成功',
    category: '通知',
    time: '刚刚',
    description: '新版本已部署到预览环境。',
  },
  {
    id: 'review',
    title: '林知夏邀请你评审',
    category: '消息',
    time: '8 分钟前',
    description: '工作台导航的交互稿已更新。',
  },
  { id: 'task', title: '确认本周发布清单', category: '待办', time: '1 小时前' },
  { id: 'invite', title: '陈序已加入项目', category: '通知', time: '昨天', read: true },
]

function NotificationsDemo() {
  const [items, setItems] = React.useState(messages)
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-5">
      <NotificationCenter
        items={items}
        onRead={(id) =>
          setItems((list) => list.map((item) => (item.id === id ? { ...item, read: true } : item)))
        }
        onReadAll={(category) =>
          setItems((list) =>
            list.map((item) =>
              !category || item.category === category ? { ...item, read: true } : item,
            ),
          )
        }
        onClear={(category) =>
          setItems((list) => (category ? list.filter((item) => item.category !== category) : []))
        }
      />
      <output className="text-xs text-muted-foreground">
        {items.filter((item) => !item.read).length} 条未读 / 共 {items.length} 条
      </output>
      <Button variant="outline" size="sm" className="text-xs" onClick={() => setItems(messages)}>
        <RotateCcw aria-hidden />
        恢复示例
      </Button>
    </div>
  )
}

const primaryAccount = { name: '林知夏', email: 'lin@example.com' }
const secondaryAccount = { name: '陈序', email: 'chen@example.com' }

function AccountDemo() {
  const [account, setAccount] = React.useState(primaryAccount)
  const [showDetails, setShowDetails] = React.useState(false)
  const [signedIn, setSignedIn] = React.useState(true)
  const other = account === primaryAccount ? secondaryAccount : primaryAccount

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-5">
      {signedIn ? (
        <>
          <UserMenu
            {...account}
            items={[
              {
                label: showDetails ? '收起资料' : '个人资料',
                icon: UserRound,
                onSelect: () => setShowDetails(!showDetails),
              },
              {
                label: `切换到${other.name}`,
                icon: ArrowRightLeft,
                onSelect: () => setAccount(other),
              },
              {
                label: '退出登录',
                icon: LogOut,
                destructive: true,
                onSelect: () => setSignedIn(false),
              },
            ]}
          />
          {showDetails && <span className="text-sm text-muted-foreground">{account.email}</span>}
        </>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setSignedIn(true)}>
          重新登录示例账号
        </Button>
      )}
    </div>
  )
}

function FullscreenDemo() {
  const [active, setActive] = React.useState(Boolean(document.fullscreenElement))
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => {
    function sync() {
      setActive(Boolean(document.fullscreenElement))
      setFailed(false)
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-5">
      <FullscreenButton className="border" onError={() => setFailed(true)} />
      <output className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {active && <Check className="size-4" aria-hidden />}
        {failed
          ? '全屏切换失败，请重试'
          : !document.fullscreenEnabled
            ? '当前环境不支持全屏'
            : active
              ? '已全屏，按 Esc 退出'
              : '窗口模式'}
      </output>
    </div>
  )
}

export function ControlsDemo({ id }: { id: number }) {
  switch (id) {
    case 6:
      return <LoadingDemo />
    case 7:
      return <PickerDemo />
    case 8:
      return <ButtonsDemo />
    case 9:
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-5">
          {Object.keys(deploymentStates).map((status) => (
            <StatusBadge key={status} status={status} mapping={deploymentStates} />
          ))}
        </div>
      )
    case 15:
      return <NotificationsDemo />
    case 16:
      return <AccountDemo />
    case 17:
      return <FullscreenDemo />
    default:
      return null
  }
}
