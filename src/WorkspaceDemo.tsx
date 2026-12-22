import * as React from 'react'
import { Folder, House, PanelLeft, Search, Settings, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminLayout } from '@registry/react/blocks/admin-layout'
import { PageTabs, type PageTab } from '@registry/react/blocks/page-tabs'
import { NavigationMenu } from '@registry/react/blocks/navigation-menu'
import { BreadcrumbMenu } from '@registry/react/ui/breadcrumb-menu'
import { ThemeSwitcher } from '@registry/react/ui/theme-switcher'

const pages = [
  { id: 'home', label: '工作台', icon: <House />, pinned: true },
  { id: 'projects', label: '项目列表', icon: <Folder /> },
  { id: 'members', label: '成员管理', icon: <Users /> },
  { id: 'settings', label: '团队设置', icon: <Settings /> },
]
const menu = [
  pages[0]!,
  { id: 'team', label: '团队空间', icon: <Folder />, children: pages.slice(1) },
]

function TabsDemo() {
  const [tabs, setTabs] = React.useState<PageTab[]>(pages)
  const [active, setActive] = React.useState('projects')
  const [refreshes, setRefreshes] = React.useState<Record<string, number>>({})
  const [expanded, setExpanded] = React.useState(false)
  return (
    <div
      className={
        expanded ? 'fixed inset-0 z-40 bg-background' : 'overflow-hidden rounded-lg border'
      }
    >
      <PageTabs
        tabs={tabs}
        active={active}
        onSelect={setActive}
        onChange={setTabs}
        onRefresh={(id) => {
          setActive(id)
          setRefreshes((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
        }}
        onFullscreen={(id) => {
          setActive(id)
          setExpanded(true)
        }}
      />
      <div className="flex min-h-56 flex-col items-center justify-center gap-5 p-5">
        {expanded && (
          <Button size="sm" variant="outline" onClick={() => setExpanded(false)}>
            <X />
            退出内容全屏
          </Button>
        )}
        <div className="text-lg font-semibold">{tabs.find((tab) => tab.id === active)?.label}</div>
        <p className="text-sm text-muted-foreground">当前页已刷新 {refreshes[active] ?? 0} 次</p>
        <div className="flex flex-wrap gap-2">
          {pages
            .filter((item) => !tabs.some((tab) => tab.id === item.id))
            .map((item) => (
              <Button
                key={item.id}
                variant="outline"
                size="sm"
                onClick={() => {
                  setTabs([...tabs, item])
                  setActive(item.id)
                }}
              >
                打开{item.label}
              </Button>
            ))}
        </div>
      </div>
    </div>
  )
}

function LayoutDemo({ navigationOnly }: { navigationOnly: boolean }) {
  const [active, setActive] = React.useState('projects')
  const [collapsed, setCollapsed] = React.useState(false)
  const [mixed, setMixed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const current = pages.find((page) => page.id === active)!
  const sidebar = (
    <NavigationMenu
      className="p-2"
      items={menu}
      active={active}
      collapsed={collapsed && !mobileOpen}
      mode={mixed ? 'mixed' : 'inline'}
      onSelect={(id) => {
        setActive(id)
        setMobileOpen(false)
      }}
    />
  )
  const header = (
    <div className="flex flex-wrap items-center gap-2 p-2">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          if (!navigationOnly && matchMedia('(width < 48rem)').matches) setMobileOpen(true)
          else setCollapsed(!collapsed)
        }}
      >
        <PanelLeft />
        {collapsed ? '展开' : '菜单'}
      </Button>
      <Button size="sm" variant="outline" onClick={() => setMixed(!mixed)}>
        {mixed ? '切换内嵌导航' : '切换混合导航'}
      </Button>
    </div>
  )
  const content = (
    <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 bg-muted/50 text-sm">
      {current.icon}
      {current.label}
    </div>
  )
  if (navigationOnly)
    return (
      <div className="rounded-lg border">
        {header}
        <div className="flex min-h-64 border-t">
          <div className={collapsed ? 'w-14' : 'w-40'}>{sidebar}</div>
          <div className="flex-1">{content}</div>
        </div>
      </div>
    )
  return (
    <AdminLayout
      className="h-80 rounded-lg border"
      sidebarClassName={collapsed ? 'w-14' : 'w-44'}
      header={header}
      sidebar={sidebar}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onMobileOpenChange={setMobileOpen}
      footer={<p className="p-2 text-center text-xs text-muted-foreground">QuiAI 团队空间</p>}
    >
      {content}
    </AdminLayout>
  )
}

export function WorkspaceDemo({
  id,
  openSearch,
  dark,
  onDarkChange,
}: {
  id: number
  openSearch: () => void
  dark: boolean
  onDarkChange: (dark: boolean) => void
}) {
  const [current, setCurrent] = React.useState('projects')
  if (id === 10) return <TabsDemo />
  if (id === 12 || id === 13) return <LayoutDemo navigationOnly={id === 13} />
  return (
    <div className="flex min-h-56 items-center justify-center gap-3 text-sm">
      {id === 11 && (
        <Button variant="outline" onClick={openSearch}>
          <Search />
          搜索组件 <kbd className="ml-4 text-xs text-muted-foreground">Ctrl K</kbd>
        </Button>
      )}
      {id === 14 && (
        <BreadcrumbMenu
          onSelect={setCurrent}
          items={[
            { id: 'home', label: '工作台' },
            ...(current === 'home'
              ? []
              : [
                  {
                    id: current,
                    label: pages.find((p) => p.id === current)?.label,
                    alternatives: pages.slice(1),
                  },
                ]),
            ...(current === 'home'
              ? [{ id: 'team', label: '打开页面', alternatives: pages.slice(1) }]
              : []),
          ]}
        />
      )}
      {id === 18 && (
        <>
          <ThemeSwitcher dark={dark} onDarkChange={onDarkChange} />
          {dark ? '深色模式' : '浅色模式'}
        </>
      )}
    </div>
  )
}
