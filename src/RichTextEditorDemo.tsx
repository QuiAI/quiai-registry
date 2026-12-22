import * as React from 'react'
import { RichTextEditor } from '@registry/react/blocks/rich-text-editor'
import { Button } from '@/components/ui/button'

const initialContent = `<h2>QuiAI 富文本编辑器</h2>
<p>基于社区最受欢迎的 <strong>Tiptap v3</strong> 与 <code>shadcn/ui Zinc</code> 设计规范构建，开箱支持 <em>斜体</em>、<s>删除线</s> 与 <code>行内代码</code>。</p>
<ul>
  <li>语义化 Token，亮暗色模式自动适配</li>
  <li>纯 Headless 架构，零侵入 Tailwind v4</li>
  <li>输出干净的标准 HTML，方便接口提交与存储</li>
</ul>
<blockquote>好工具应该是克制、可靠、随时可扩展的。</blockquote>
<pre><code>pnpm dlx shadcn@latest add @quiai/rich-text-editor</code></pre>`

export default function RichTextEditorDemo() {
  const [content, setContent] = React.useState(initialContent)
  const [readOnly, setReadOnly] = React.useState(false)
  const [showHtml, setShowHtml] = React.useState(false)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={readOnly ? 'default' : 'outline'}
          size="sm"
          onClick={() => setReadOnly((prev) => !prev)}
        >
          {readOnly ? '切回编辑' : '只读模式'}
        </Button>
        <Button
          type="button"
          variant={showHtml ? 'default' : 'outline'}
          size="sm"
          onClick={() => setShowHtml((prev) => !prev)}
        >
          {showHtml ? '隐藏 HTML' : '查看 HTML 输出'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setContent(initialContent)}>
          重置内容
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        支持直接粘贴剪贴板截图、拖拽本地图片到编辑区，或点击工具栏「插入图片」按钮。未传{' '}
        <code className="rounded bg-muted px-1 py-0.5 font-mono">onUploadImage</code> 时自动转为本地
        Data URL 预览。
      </p>
      <RichTextEditor
        value={content}
        onChange={setContent}
        readOnly={readOnly}
        onUploadError={() => {
          /* handled cleanly by consumer toast if needed */
        }}
      />
      {showHtml && (
        <pre className="max-h-56 overflow-auto rounded-lg border border-border bg-muted p-4 font-mono text-xs break-all whitespace-pre-wrap text-foreground">
          {content}
        </pre>
      )}
    </div>
  )
}
