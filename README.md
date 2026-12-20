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
