# quiai-registry

个人高密度桌面端 / 开发者工具风格的 **shadcn 私有组件源（Private Registry）**，基于 `pnpm` + `TypeScript`（严格模式）+ `Vite` + `React` + `Tailwind CSS`。

## 目录结构

```text
quiai-registry/
├── registry.json               # 根清单（include 聚合各框架子清单）
├── registry/
│   └── react/
│       ├── registry.json       # React 组件注册清单
│       ├── ui/                 # 基础与扩展 UI 组件
│       ├── hooks/              # 通用 Hooks
│       ├── blocks/             # 复合业务区块
│       └── styles/             # 主题与样式 Token
├── public/r/                   # shadcn build 生成的标准 JSON 产物（提交到 Git）
└── src/                        # 本地 Vite 预览调试页
```

> 后续如需扩展 Vue（`shadcn-vue`），新增 `registry/vue/` 与独立清单并输出到 `public/r/vue/`，与 React 互不污染。

## 开发与构建

```bash
pnpm install

# 启动本地预览页（同时在 http://localhost:5173/r/{name}.json 暴露产物）
pnpm dev

# 校验类型 + 校验清单 + 构建 public/r/*.json
pnpm check
```

新增组件流程：

1. 在 `registry/react/ui/`（或 `hooks/`、`blocks/`）编写源码。
2. 在 `registry/react/registry.json` 的 `items` 中注册该条目。
3. 运行 `pnpm check` 生成并更新 `public/r/*.json`，连同源码一起提交推送。

## 在其他项目中消费

### 方式一：通过 GitHub Raw + PAT 远程拉取（推荐，零服务器）

1. 在 GitHub 生成一个 Fine-grained Personal Access Token，仅授予 `QuiAI/quiai-registry` 仓库的 **Contents: Read-only** 权限。
2. 在消费项目的 `.env.local`（不要提交到 Git）中写入：

```bash
QUITEER_REGISTRY_TOKEN=github_pat_xxxxxxxxx
```

3. 在消费项目的 `components.json` 中配置 `registries`。已有项目可并列保留 `@quiteer`，使用相同的 URL 和请求头：

```json
{
  "registries": {
    "@quiai": {
      "url": "https://raw.githubusercontent.com/QuiAI/quiai-registry/main/public/r/{name}.json",
      "headers": {
        "Authorization": "Bearer ${QUITEER_REGISTRY_TOKEN}"
      }
    }
  }
}
```

4. 执行 CLI 一键拉取：

```bash
pnpm dlx shadcn@latest add @quiai/action-button
```

### 方式二：本机联调拉取（免 Token）

在本仓库运行 `pnpm dev` 后，在目标项目直接拉取本地产物：

```bash
pnpm dlx shadcn@latest add http://localhost:5173/r/action-button.json
```

## ThemeConfig 主题配置

[本地交互预览](http://127.0.0.1:5173/#theme-config) · [区块入口](registry/react/blocks/theme-config/index.ts) · [安装产物](public/r/theme-config.json)

区块基于 Soybean Admin 2.3.1 的主题抽屉和配置结构，适用于 React、Vite 和 Tailwind CSS 4。它独立于轻量的 `settings-drawer`。修改源码后运行 `pnpm check` 重新生成清单。

在使用方安装本地构建产物。发布到已配置的私有源后也可以使用 `@quiai/theme-config`。

```sh
pnpm dlx shadcn@latest add http://127.0.0.1:5173/r/theme-config.json
```

在全局 CSS 的 Tailwind 导入后追加下面的导入。路径以 `src/styles/globals.css` 为例。

```css
@import '../components/theme-config/theme.css';
```

在根组件挂载一次 Sonner 的 `Toaster`。已有布局可以直接把 `<ThemeConfig userName={userName} />` 放在工具栏，并通过 `useThemeConfig(s => s.settings)` 读取设置。需要布局、菜单和页签联动时，按下面的方式接入。第一个页面作为固定首页。

```tsx
import { ThemeConfig, ThemeLayout } from '@/components/theme-config'

;<ThemeLayout
  title="Soybean 管理系统"
  pages={[{ id: '/', label: '首页' }]}
  active={pathname}
  onNavigate={navigate}
  userName={userName}
  themeConfig={<ThemeConfig userName={userName} />}
>
  {children}
</ThemeLayout>
```

`ThemeConfig` 支持 `defaultOpen` 和受控的 `open`、`onOpenChange`。复制配置会输出可用于替换 `settings/theme.ts` 中 `themeSettings` 的对象。浏览器使用 `quiai-theme-v2` 保存偏好和可选的标签缓存。切页动画依赖宿主路由启用 View Transitions。亮暗切换的圆形过渡会尊重系统减少动态效果的设置。
