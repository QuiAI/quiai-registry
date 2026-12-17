import { useState } from "react"
import { Toaster, toast } from "sonner"

import { ActionButton } from "@registry/react/ui/action-button"

export function App() {
  const [saving, setSaving] = useState(false)

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success("已触发 ActionButton 示例动作")
    }, 800)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
      <header className="space-y-1 border-b pb-4">
        <h1 className="text-base font-semibold tracking-tight">
          quiteer-registry
        </h1>
        <p className="text-xs text-muted-foreground">
          高密度桌面端 / 开发者工具私有 shadcn 组件源本地预览
        </p>
      </header>

      <section className="space-y-3 rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium">ActionButton</h2>
            <p className="text-xs text-muted-foreground">
              registry/react/ui/action-button.tsx
            </p>
          </div>
          <code className="rounded bg-muted px-2 py-0.5 text-[11px]">
            @quiteer/action-button
          </code>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <ActionButton loading={saving} shortcut="⌘S" onClick={handleSave}>
            保存配置
          </ActionButton>
          <ActionButton variant="outline" shortcut="⌘K">
            命令面板
          </ActionButton>
          <ActionButton variant="secondary" loading>
            同步中
          </ActionButton>
        </div>
      </section>

      <Toaster position="bottom-right" />
    </main>
  )
}
