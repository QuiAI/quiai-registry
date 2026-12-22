/// <reference types="vite/client" />

import * as React from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Eye,
  Maximize2,
  Minimize2,
  PanelLeft,
  RotateCcw,
  Search,
  Terminal,
  User,
  Settings2,
} from 'lucide-react'

import { Toaster, toast } from 'sonner'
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
import RichTextEditorDemo from './RichTextEditorDemo'
import OaDemo from './OaDemo'
import logo from '@registry/react/blocks/theme-config/icons/logo.png'
import { AdminLayout } from '@registry/react/blocks/admin-layout'
import { CommandPalette } from '@registry/react/blocks/command-palette'
import { NavigationMenu } from '@registry/react/blocks/navigation-menu'
import { BreadcrumbMenu } from '@registry/react/ui/breadcrumb-menu'
import { ThemeSwitcher } from '@registry/react/ui/theme-switcher'
import { UserMenu } from '@registry/react/ui/user-menu'
import { NotificationCenter, type NotificationItem } from '@registry/react/ui/notification-center'
import { catalog, categories, type Example } from './catalog'
import { WorkspaceDemo } from './WorkspaceDemo'
import './index.css'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

const TableDemo = React.lazy(() => import('./TableDemo').then((m) => ({ default: m.TableDemo })))
const ControlsDemo = React.lazy(() =>
  import('./ControlsDemo').then((m) => ({ default: m.ControlsDemo })),
)
const DisplayDemo = React.lazy(() =>
  import('./DisplayDemo').then((m) => ({ default: m.DisplayDemo })),
)
const HooksDemo = React.lazy(() => import('./HooksDemo').then((m) => ({ default: m.HooksDemo })))
const sources = import.meta.glob<string>('../registry/react/*/*.{ts,tsx}', {
  import: 'default',
  query: '?raw',
})

const themeSources = import.meta.glob<string>(
  '../registry/react/blocks/theme-config/**/*.{ts,tsx,css,json}',
  {
    import: 'default',
    query: '?raw',
  },
)
const themePrefix = '../registry/react/blocks/theme-config/'

const navigation = categories.map((group) => ({
  id: group,
  label: group,
  children: catalog
    .filter((item) => item.group === group)
    .map((item) => ({
      id: item.slug,
      label: item.name.startsWith('use') ? item.name : item.label,
      icon: <item.icon />,
      suffix: <span className="font-mono text-[11px] font-normal opacity-55">{item.number}</span>,
    })),
}))
const commands = catalog.map((item) => ({
  id: item.slug,
  label: item.label,
  hint: item.name,
  group: item.group,
  keywords: [item.number, item.name],
  icon: <item.icon />,
}))

function readLocation() {
  const value = location.hash.slice(1)
  return catalog.find((item) => item.slug === value || item.number === value) ?? catalog[0]!
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <Button
      size="icon"
      variant="ghost"
      title={label}
      aria-label={copied ? '已复制' : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
        } catch {
          toast.error('复制失败，请手动选择文本')
        }
      }}
    >
      {copied ? <Check className="text-emerald-500" /> : <Copy />}
    </Button>
  )
}

function ExamplePanel({
  item,
  dark,
  onDarkChange,
  openSearch,
}: {
  item: Example
  dark: boolean
  onDarkChange: (dark: boolean) => void
  openSearch: () => void
}) {
  const [mode, setMode] = React.useState('preview')
  const [expanded, setExpanded] = React.useState(false)
  const [version, setVersion] = React.useState(0)
  const { id, name, label, description, slug } = item
  const [source, setSource] = React.useState('')
  const [file, setFile] = React.useState('index.ts')
  React.useEffect(() => {
    if (mode !== 'source' || source) return undefined
    const loadSource =
      slug === 'theme-config'
        ? themeSources[themePrefix + file]
        : Object.entries(sources).find(
            ([path]) => path.endsWith('/' + slug + '.tsx') || path.endsWith('/' + slug + '.ts'),
          )?.[1]
    let active = true
    if (loadSource)
      loadSource()
        .then((text) => {
          if (active) setSource(text)
        })
        .catch(() => toast.error('源码加载失败，请重新打开'))
    return () => {
      active = false
    }
  }, [mode, slug, source, file])
  const install = `pnpm dlx shadcn@latest add ${location.origin}/r/${slug}.json`
  const previous = catalog[id - 2]
  const next = catalog[id]
  const top = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    top.current?.parentElement?.scrollTo(0, 0)
  }, [])
  React.useEffect(() => {
    if (!expanded) return undefined
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setExpanded(false)
    }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [expanded])

  function demo() {
    if (
      slug === 'conversation-list' ||
      slug === 'chat-header' ||
      slug === 'message-card' ||
      slug === 'chat-composer'
    )
      return <OaDemo slug={slug} />
    if (slug === 'rich-text-editor') return <RichTextEditorDemo />
    if (slug === 'theme-config')
      return (
        <iframe
          title="主题配置预览"
          className={cn(
            'w-full rounded-md border',
            expanded ? 'h-[calc(100dvh-96px)]' : 'h-[76dvh] min-h-[500px]',
          )}
          src="?preview=theme-config"
          sandbox="allow-scripts"
        />
      )
    if (id <= 5) return <TableDemo id={id} />
    if (id <= 9 || (id >= 15 && id <= 17)) return <ControlsDemo id={id} />
    if (id <= 18)
      return (
        <WorkspaceDemo id={id} dark={dark} onDarkChange={onDarkChange} openSearch={openSearch} />
      )
    if (id <= 25) return <DisplayDemo id={id} />
    return <HooksDemo id={id} />
  }
  const expandLabel = expanded ? '退出放大' : '放大预览'
  return (
    <div ref={top} className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-7 lg:px-10 lg:py-8">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">{name}</h1>
        <span className="text-base font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      <Tabs
        unstyled
        value={mode}
        onValueChange={setMode}
        className={cn(
          'mt-6 overflow-hidden rounded-xl border bg-background shadow-xs',
          expanded && 'fixed inset-0 z-30 mt-0 overflow-auto rounded-none',
        )}
      >
        <div className="flex items-center justify-between gap-1 border-b px-3 sm:px-5">
          <TabsList unstyled aria-label="查看方式" className="flex gap-5">
            {[
              { key: 'preview', text: '预览', Icon: Eye },
              { key: 'source', text: '源码', Icon: Code2 },
            ].map(({ key, text, Icon }) => (
              <TabsTrigger
                unstyled
                key={key}
                value={key}
                className="-mb-px flex h-12 items-center gap-2 border-b-2 border-transparent px-1 text-[13px] font-medium text-muted-foreground data-active:border-primary data-active:text-primary"
              >
                <Icon className="size-4" />
                {text}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="flex gap-0.5 text-muted-foreground">
            {mode === 'preview' ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="重置示例"
                title="重置示例"
                onClick={() => {
                  if (slug === 'theme-config') localStorage.removeItem('quiai-theme-v2')
                  if (id === 1 || id === 2) sessionStorage.removeItem('quiai:table-demo:' + id)
                  setVersion((v) => v + 1)
                }}
              >
                <RotateCcw />
              </Button>
            ) : (
              source && <CopyButton value={source} label="复制源码" />
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-label={expandLabel}
              title={expandLabel}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <Minimize2 /> : <Maximize2 />}
            </Button>
          </div>
        </div>
        <TabsContent
          unstyled
          keepMounted
          value="preview"
          data-testid={'demo-' + slug}
          className="p-3 outline-none data-hidden:hidden sm:p-5"
        >
          <React.Suspense key={version} fallback={<Loading className="p-14" />}>
            {demo()}
          </React.Suspense>
        </TabsContent>
        <TabsContent unstyled value="source" className="min-w-0">
          {slug === 'theme-config' && (
            <Select
              value={file}
              onValueChange={(value) => {
                setFile(value)
                setSource('')
              }}
            >
              <SelectTrigger aria-label="源码文件" size="sm" className="m-3 max-w-[90%] font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="font-mono">
                {Object.keys(themeSources).map((path) => {
                  const filename = path.slice(themePrefix.length)
                  return (
                    <SelectItem key={path} value={filename}>
                      {filename}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          )}
          {source ? (
            <pre
              className={cn(
                'max-h-[60vh] overflow-auto bg-muted/45 p-5 text-[13px] leading-6',
                expanded && 'max-h-none',
              )}
            >
              <code>{source}</code>
            </pre>
          ) : (
            <Loading className="bg-muted/45 p-14" />
          )}
        </TabsContent>
      </Tabs>
      <h2 className="mt-7 mb-3 text-base font-semibold">安装</h2>
      <div className="flex items-center gap-3 rounded-lg border bg-muted/60 px-3 py-2 text-muted-foreground">
        <Terminal className="size-4 shrink-0" />
        <code className="flex-1 overflow-auto text-[13px] whitespace-nowrap text-foreground">
          {install}
        </code>
        <CopyButton value={install} label="复制安装命令" />
      </div>
      <div className="mt-7 flex items-center justify-between gap-2 border-t pt-5 text-sm text-muted-foreground">
        {previous && (
          <a className="flex items-center gap-2 hover:text-primary" href={'#' + previous.slug}>
            <ArrowLeft className="size-4" />
            {previous.name}
          </a>
        )}
        {next && (
          <a className="ml-auto flex items-center gap-2 hover:text-primary" href={'#' + next.slug}>
            {next.name}
            <ArrowRight className="size-4" />
          </a>
        )}
      </div>
    </div>
  )
}

export function App() {
  const [active, setActive] = React.useState(readLocation)
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobile, setMobile] = React.useState(false)
  const [search, setSearch] = React.useState(false)
  const [dark, setDark] = React.useState(() => localStorage.getItem('quiai-theme') === 'dark')
  const [messages, setMessages] = React.useState<NotificationItem[]>([
    { id: 'page-tabs', title: '多页签', description: '右键打开页签操作菜单', category: '工作台' },
    { id: 'chart', title: '趋势图表', description: '点击图例切换数据系列', category: '数据展示' },
  ])
  React.useEffect(() => {
    function sync() {
      setActive(readLocation())
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  React.useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('quiai-theme', dark ? 'dark' : 'light')
  }, [dark])
  React.useEffect(() => {
    document.title = active.name + ' · QuiAI UI'
    document.querySelector('aside [aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])
  function go(slug: string) {
    setMobile(false)
    location.hash = slug
  }
  const compact = collapsed && !mobile
  const sidebar = (
    <div className="flex h-full flex-col bg-muted/40">
      <a
        href="#data-table"
        onClick={() => setMobile(false)}
        aria-label="QuiAI UI 首页"
        className={cn(
          'flex h-16 shrink-0 items-center gap-2.5 px-5',
          compact && 'justify-center px-0',
        )}
      >
        <img src={logo} alt="" className="size-8 shrink-0 rounded-[9px] object-cover" />
        {!compact && (
          <span className="text-[20px] font-bold tracking-tight">
            QuiAI <span className="font-medium text-muted-foreground">UI</span>
          </span>
        )}
      </a>
      <button
        type="button"
        aria-label="搜索组件"
        onClick={() => {
          setMobile(false)
          setSearch(true)
        }}
        className={cn(
          'mx-4 mt-1 mb-1 flex h-9 shrink-0 items-center gap-2 rounded-lg border bg-background px-3 text-[13px] text-muted-foreground shadow-xs hover:border-primary/50',
          compact && 'mx-2 justify-center',
        )}
      >
        <Search className="size-4 shrink-0" />
        {!compact && (
          <>
            搜索组件
            <kbd className="ml-auto rounded border bg-muted/50 px-1.5 text-[10px]">Ctrl K</kbd>
          </>
        )}
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
        <NavigationMenu
          items={compact ? navigation.flatMap((group) => group.children) : navigation}
          className={cn('text-foreground/80', compact && 'pt-3')}
          active={active.slug}
          onSelect={go}
          collapsed={compact}
        />
      </div>
    </div>
  )
  const header = (
    <div className="flex h-14 items-center gap-1 px-3 sm:gap-3 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="切换侧栏"
        onClick={() => {
          if (matchMedia('(width < 48rem)').matches) setMobile(!mobile)
          else setCollapsed(!collapsed)
        }}
      >
        <PanelLeft />
      </Button>
      <div className="hidden h-4 w-px bg-border sm:block" />
      <BreadcrumbMenu
        items={[
          {
            id: active.group,
            label: active.group,
            alternatives: categories.map((group) => ({ id: group, label: group })),
          },
          { id: active.slug, label: active.name },
        ]}
        onSelect={(group) => go(catalog.find((item) => item.group === group)!.slug)}
      />
      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
        <ThemeSwitcher dark={dark} onDarkChange={setDark} />
        <NotificationCenter
          items={messages}
          onRead={(id) =>
            setMessages((list) =>
              list.map((item) => (item.id === id ? { ...item, read: true } : item)),
            )
          }
          onReadAll={(group) =>
            setMessages((list) =>
              list.map((item) =>
                !group || item.category === group ? { ...item, read: true } : item,
              ),
            )
          }
          onSelect={(item) => go(item.id)}
          onClear={(group) =>
            setMessages((list) => list.filter((item) => group && item.category !== group))
          }
        />
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
        <UserMenu
          name="Quiteer"
          compact
          items={[
            { icon: User, label: '用户菜单', onSelect: () => go('user-menu') },
            { icon: Settings2, label: '设置抽屉', onSelect: () => go('settings-drawer') },
          ]}
        />
      </div>
    </div>
  )
  return (
    <>
      <AdminLayout
        header={header}
        sidebar={sidebar}
        collapsed={collapsed}
        mobileOpen={mobile}
        onMobileOpenChange={setMobile}
      >
        <ExamplePanel
          key={active.slug}
          item={active}
          dark={dark}
          onDarkChange={setDark}
          openSearch={() => setSearch(true)}
        />
      </AdminLayout>
      <CommandPalette
        items={commands}
        open={search}
        onOpenChange={setSearch}
        onSelect={go}
        placeholder="搜索组件名称或编号…"
      />
      <Toaster theme={dark ? 'dark' : 'light'} />
    </>
  )
}
