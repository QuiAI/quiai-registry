# AGENTS.md — quiteer-registry

> QuiAI 私有组件、区块与 Hooks 注册中心（`@quiai`），基于纯 `@base-ui/react` 与 shadcn 源码分发模型。
> 本文件只做路由与高频红线速查；**完整依赖白名单以 `qforge` CLI（`qforge catalog --json`）为唯一权威**。
> **单一写入权**：本文件与 `CLAUDE.md` 仅限用户本人 + 架构端（经拍板后）维护，业务 Agent 一律只读禁改。

## 1. 组件与技术栈红线
- **纯 Base UI**：仅使用 `@base-ui/react` 封装，**严禁引入** `radix-ui` 或 `cmdk`。
- **组合约定**：使用 Base UI 的 `render` 属性（非按钮触发器补 `nativeButton={false}`），禁止写 Radix 惯性的 `asChild`；状态样式用 `data-open:` / `data-closed:` / `data-pressed:`。
- **Lint 严规**：`oxlint.config.ts` 开启 `correctness: 'error'`；禁止在 `useEffect` 内同步 `setState`（触发 `react(set-state-in-effect)`），清理/派生逻辑改用事件驱动或渲染期派生。
- **异步与安全**：异步回调需检查卸载/销毁态（如 Tiptap `editor.isDestroyed`）；富文本与上传类组件需限制默认 Data URL 体积并校验 `src` 协议。

## 2. 产物同步与常用命令
```bash
pnpm check            # 校验 + 构建 public/r/*.json + 生成确定性 catalog-index.json 与 llms.txt
pnpm check:whitelist  # 远端依赖白名单校验（需配置 GitHub token）
pnpm fmt              # oxfmt --write .
```
- 修改 `registry/react/**` 或 `scripts/gen-catalog.mjs` 后**必须**重跑 `pnpm check`，确保 `public/r/*.json`、`public/r/catalog-index.json` 与 `public/r/llms.txt` 与源码一致且重跑零漂移。
- `shadcn build` 可能在 `public/r/theme-config.json` 产生随机 SVG UUID 噪音；若内容无实质变更，提交前先 `git checkout -- public/r/theme-config.json`。
- 严禁手改生成的 `public/r/catalog-index.json` 与 `public/r/llms.txt`；通用组合范例统一维护在 `scripts/gen-catalog.mjs`。
