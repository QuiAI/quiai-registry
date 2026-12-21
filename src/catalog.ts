import {
  Table2, PanelTop, Columns3, SquarePen, ShieldCheck, LoaderCircle, Shapes, MousePointerClick, Tags, PanelsTopLeft, Command, LayoutDashboard, ListTree, ChevronsRight, Bell, CircleUserRound, Maximize, SunMoon, Palette, Settings2, Hash, TrendingUp, FileWarning, ChartNoAxesCombined, Database, Timer, KeyRound, ToggleLeft, RefreshCw
} from "lucide-react"

export const categories = ["后台通用", "工作台与导航", "展示与主题", "Hooks"]

export const catalog = [
  { name: "DataTable", label: "数据表格", icon: Table2, description: "支持分页、行选择和自定义操作列，内置加载、空数据与错误重试状态。" },
  { name: "TableToolbar", label: "表格工具栏", icon: PanelTop, description: "组合搜索、新增、批量操作、刷新和导出。" },
  { name: "ColumnSettings", label: "列设置", icon: Columns3, description: "勾选可见列，拖动手柄调整列的展示顺序。" },
  { name: "FormDialog", label: "表单弹窗", icon: SquarePen, description: "在同一个弹窗中处理新增、编辑、表单校验与异步提交。" },
  { name: "ConfirmAction", label: "操作确认", icon: ShieldCheck, description: "为删除等操作提供二次确认与提交反馈。" },
  { name: "LoadingEmptyWrapper", label: "加载与空状态", icon: LoaderCircle, description: "统一展示加载、空数据和错误重试状态。" },
  { name: "IconPicker", label: "图标选择器", icon: Shapes, description: "按名称搜索图标，预览并选择需要的图标。" },
  { name: "IconButton", label: "图标按钮", icon: MousePointerClick, description: "带悬浮提示与无障碍标签的紧凑操作按钮。" },
  { name: "StatusBadge", label: "状态标签", icon: Tags, description: "用一致的颜色和文本区分业务状态。" },
  { name: "PageTabs", label: "多页签", icon: PanelsTopLeft, description: "同时打开多个页面，右键刷新或批量关闭页签。" },
  { name: "CommandPalette", label: "命令面板", icon: Command, description: "搜索组件，使用方向键选择，按 Enter 打开。" },
  { name: "AdminLayout", label: "后台布局", icon: LayoutDashboard, description: "组合顶栏、侧栏、页签和内容区，支持折叠与移动端导航。" },
  { name: "NavigationMenu", label: "导航菜单", icon: ListTree, description: "展示多级导航，切换内嵌、折叠和混合模式。" },
  { name: "BreadcrumbMenu", label: "面包屑", icon: ChevronsRight, description: "沿路径返回上级，或通过下拉菜单切换同级页面。" },
  { name: "NotificationCenter", label: "消息中心", icon: Bell, description: "分类查看未读消息，支持标记已读与清空。" },
  { name: "UserMenu", label: "用户菜单", icon: CircleUserRound, description: "在头像菜单中展示身份信息与账号操作。" },
  { name: "FullscreenButton", label: "全屏按钮", icon: Maximize, description: "进入或退出浏览器全屏，同步显示当前状态。" },
  { name: "ThemeSwitcher", label: "主题切换", icon: SunMoon, description: "以点击位置为中心，切换整个页面的明暗主题。" },
  { name: "ColorPicker", label: "颜色选择器", icon: Palette, description: "从预设色板选色，或输入自定义颜色。" },
  { name: "SettingsDrawer", label: "设置抽屉", icon: Settings2, description: "调整主题和布局，预览、复制或重置配置。" },
  { name: "CountTo", label: "数字动画", icon: Hash, description: "为数值变化添加过渡动画，支持精度与格式设置。" },
  { name: "StatisticCard", label: "指标卡片", icon: TrendingUp, description: "展示核心数据和变化趋势。" },
  { name: "ExceptionPage", label: "异常页面", icon: FileWarning, description: "展示 403、404、500 页面及对应的恢复操作。" },
  { name: "AppLoading", label: "应用加载", icon: LoaderCircle, description: "应用初始化时显示统一的加载状态，支持全屏或嵌入展示。" },
  { name: "Chart", label: "图表", icon: ChartNoAxesCombined, description: "响应容器尺寸与主题变化，悬停查看数据详情。" },
  { name: "useTable", label: "表格请求", icon: Database, description: "管理异步分页请求、参数更新、结果转换与刷新。" },
  { name: "useCountdown", label: "倒计时", icon: Timer, description: "控制倒计时的启动、暂停和重置。" },
  { name: "usePermission", label: "权限判断", icon: KeyRound, description: "依据当前权限控制界面元素的显示和可用状态。" },
  { name: "useBoolean", label: "布尔状态", icon: ToggleLeft, description: "使用独立的开、关和切换操作管理布尔值。" },
  { name: "useLoading", label: "异步加载", icon: RefreshCw, description: "跟踪异步任务的执行状态，支持并发操作。" },
  { name: "ThemeConfig", label: "主题配置", icon: Palette, description: "在独立布局中调整配色、导航、页签和切页动画，查看或复制当前配置。" },
].map((entry, index) => ({
  ...entry,
  id: index + 1,
  number: String(index + 1).padStart(2, "0"),
  group: categories[index < 9 ? 0 : index < 17 ? 1 : entry.name.startsWith("use") ? 3 : 2]!,
  slug: entry.name.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()).replace(/^-/, ""),
}))

export type Example = typeof catalog[number]
