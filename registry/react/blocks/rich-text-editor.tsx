'use client'

import * as React from 'react'
import { mergeAttributes, Node } from '@tiptap/core'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  Code,
  CodeXml,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const InlineImage = Node.create({
  name: 'image',
  group: 'block',
  draggable: true,
  atom: true,
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
    }
  },
  parseHTML() {
    return [{ tag: 'img[src]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      mergeAttributes(HTMLAttributes, {
        class: 'my-2 block max-w-full rounded-md border border-border object-contain',
      }),
    ]
  },
})

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('无法读取图片文件'))
    })
    reader.addEventListener('error', () => reject(new Error('无法读取图片文件')))
    reader.readAsDataURL(file)
  })
}

export interface RichTextEditorProps {
  /** 受控 HTML 内容 */
  value?: string
  /** 非受控初始 HTML 内容 */
  defaultValue?: string
  /** 内容变更回调（输出 HTML） */
  onChange?: (html: string) => void
  /** 可选：自定义图片上传函数，未传时自动转为本地 Data URL 预览 */
  onUploadImage?: (file: File) => Promise<string>
  /** 图片上传或读取失败回调 */
  onUploadError?: (error: unknown) => void
  /** 只读模式 */
  readOnly?: boolean
  /** 编辑器容器类名 */
  className?: string
  /** 编辑区域类名 */
  editorClassName?: string
  /** 最小高度 */
  minHeight?: number
  /** 是否显示底部字数统计栏 */
  showFooter?: boolean
  /** 可访问性标签 */
  'aria-label'?: string
}

interface ToolbarItem {
  label: string
  icon: React.ComponentType
  active?: boolean
  disabled?: boolean
  action: () => void
}

const proseClasses = [
  'outline-none',
  '[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:tracking-tight',
  '[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight',
  '[&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold',
  '[&_p]:my-2 [&_p]:leading-6',
  '[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5',
  '[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5',
  '[&_li]:my-1',
  '[&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground',
  '[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px]',
  '[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre_code]:bg-transparent [&_pre_code]:p-0',
  '[&_hr]:my-4 [&_hr]:border-border',
  '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
].join(' ')

export function RichTextEditor({
  value,
  defaultValue = '',
  onChange,
  onUploadImage,
  onUploadError,
  readOnly = false,
  className,
  editorClassName,
  minHeight = 220,
  showFooter = true,
  'aria-label': ariaLabel = '富文本编辑器',
}: RichTextEditorProps): React.JSX.Element {
  const fileInputId = React.useId()
  const [uploading, setUploading] = React.useState(false)
  const onChangeRef = React.useRef(onChange)
  const onUploadImageRef = React.useRef(onUploadImage)
  const onUploadErrorRef = React.useRef(onUploadError)
  const insertImagesRef = React.useRef<(files: File[]) => void>(() => {})

  React.useEffect(() => {
    onChangeRef.current = onChange
    onUploadImageRef.current = onUploadImage
    onUploadErrorRef.current = onUploadError
  }, [onChange, onUploadImage, onUploadError])

  const editor = useEditor({
    extensions: [StarterKit, InlineImage],
    content: value ?? defaultValue,
    editable: !readOnly,
    editorProps: {
      attributes: {
        'aria-label': ariaLabel,
        class: cn('px-4 py-3 text-sm text-foreground', proseClasses, editorClassName),
      },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((file) =>
          file.type.startsWith('image/'),
        )
        if (!files.length) return false
        event.preventDefault()
        insertImagesRef.current(files)
        return true
      },
      handleDrop: (_view, event, _slice, moved) => {
        if (moved) return false
        const files = Array.from(event.dataTransfer?.files ?? []).filter((file) =>
          file.type.startsWith('image/'),
        )
        if (!files.length) return false
        event.preventDefault()
        insertImagesRef.current(files)
        return true
      },
    },
    onUpdate: ({ editor: current }) => {
      onChangeRef.current?.(current.getHTML())
    },
  })

  React.useEffect(() => {
    insertImagesRef.current = (files: File[]) => {
      if (!editor || readOnly || !files.length) return
      setUploading(true)
      const uploader = onUploadImageRef.current ?? fileToDataUrl
      void Promise.all(
        files.map(async (file) => {
          const src = await uploader(file)
          return { src, alt: file.name || 'image' }
        }),
      )
        .then((images) => {
          const nodes = images.map((attrs) => ({ type: 'image', attrs }))
          editor.chain().focus().insertContent(nodes).run()
        })
        .catch((error: unknown) => {
          onUploadErrorRef.current?.(error)
        })
        .finally(() => {
          setUploading(false)
        })
    }
  }, [editor, readOnly])

  React.useEffect(() => {
    if (!editor) return
    editor.setEditable(!readOnly)
  }, [editor, readOnly])

  React.useEffect(() => {
    if (!editor || value === undefined) return
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [editor, value])

  const groups: ToolbarItem[][] = editor
    ? [
        [
          {
            label: '加粗',
            icon: Bold,
            active: editor.isActive('bold'),
            disabled: !editor.can().chain().focus().toggleBold().run(),
            action: () => editor.chain().focus().toggleBold().run(),
          },
          {
            label: '斜体',
            icon: Italic,
            active: editor.isActive('italic'),
            disabled: !editor.can().chain().focus().toggleItalic().run(),
            action: () => editor.chain().focus().toggleItalic().run(),
          },
          {
            label: '删除线',
            icon: Strikethrough,
            active: editor.isActive('strike'),
            disabled: !editor.can().chain().focus().toggleStrike().run(),
            action: () => editor.chain().focus().toggleStrike().run(),
          },
          {
            label: '行内代码',
            icon: Code,
            active: editor.isActive('code'),
            disabled: !editor.can().chain().focus().toggleCode().run(),
            action: () => editor.chain().focus().toggleCode().run(),
          },
        ],
        [
          {
            label: '二级标题',
            icon: Heading2,
            active: editor.isActive('heading', { level: 2 }),
            action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          },
          {
            label: '三级标题',
            icon: Heading3,
            active: editor.isActive('heading', { level: 3 }),
            action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          },
        ],
        [
          {
            label: '无序列表',
            icon: List,
            active: editor.isActive('bulletList'),
            action: () => editor.chain().focus().toggleBulletList().run(),
          },
          {
            label: '有序列表',
            icon: ListOrdered,
            active: editor.isActive('orderedList'),
            action: () => editor.chain().focus().toggleOrderedList().run(),
          },
          {
            label: '引用',
            icon: Quote,
            active: editor.isActive('blockquote'),
            action: () => editor.chain().focus().toggleBlockquote().run(),
          },
          {
            label: '代码块',
            icon: CodeXml,
            active: editor.isActive('codeBlock'),
            action: () => editor.chain().focus().toggleCodeBlock().run(),
          },
          {
            label: '分割线',
            icon: Minus,
            action: () => editor.chain().focus().setHorizontalRule().run(),
          },
          {
            label: '插入图片',
            icon: ImagePlus,
            disabled: uploading,
            action: () => {
              document.getElementById(fileInputId)?.click()
            },
          },
        ],
        [
          {
            label: '撤销',
            icon: Undo2,
            disabled: !editor.can().chain().focus().undo().run(),
            action: () => editor.chain().focus().undo().run(),
          },
          {
            label: '重做',
            icon: Redo2,
            disabled: !editor.can().chain().focus().redo().run(),
            action: () => editor.chain().focus().redo().run(),
          },
        ],
      ]
    : []

  const textLength = editor?.getText().length ?? 0

  return (
    <div
      data-slot="rich-text-editor"
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border border-border bg-background text-foreground',
        !readOnly && 'focus-within:border-ring focus-within:ring-1 focus-within:ring-ring',
        className,
      )}
    >
      <input
        id={fileInputId}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          event.target.value = ''
          if (files.length) insertImagesRef.current(files)
        }}
      />
      {!readOnly && (
        <div
          role="toolbar"
          aria-label="格式工具栏"
          className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 p-1.5"
        >
          {groups.map((group, groupIndex) => (
            <React.Fragment key={groupIndex}>
              {groupIndex > 0 && <span aria-hidden className="mx-1 h-4 w-px bg-border" />}
              <div className="flex items-center gap-0.5">
                {group.map((item) => {
                  const Icon = item.icon
                  return (
                    <Button
                      key={item.label}
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={item.label}
                      aria-pressed={item.active}
                      title={item.label}
                      disabled={item.disabled}
                      className="size-7 text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                      onClick={item.action}
                    >
                      <Icon />
                    </Button>
                  )
                })}
              </div>
            </React.Fragment>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ minHeight }}>
        <EditorContent editor={editor} />
      </div>
      {showFooter && (
        <div className="flex items-center justify-between border-t border-border bg-muted/20 px-3 py-1.5 text-xs text-muted-foreground">
          <span>
            {uploading ? '正在插入图片…' : readOnly ? '只读预览' : 'Tiptap v3 · 支持粘贴/拖拽图片'}
          </span>
          <span className="tabular-nums">{textLength} 字符</span>
        </div>
      )}
    </div>
  )
}
