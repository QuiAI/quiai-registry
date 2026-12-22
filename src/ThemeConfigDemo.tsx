import * as React from 'react'
import { FileJson, PanelsTopLeft } from 'lucide-react'
import { Toaster } from 'sonner'
import { ThemeConfig, ThemeLayout, useThemeConfig } from '@registry/react/blocks/theme-config'
import './theme-demo.css'

const pages = [
  { id: 'preview', label: '界面预览', icon: <PanelsTopLeft /> },
  { id: 'config', label: '配置文件', icon: <FileJson /> },
]

export default function ThemeConfigDemo() {
  const [active, navigate] = React.useState('preview')
  const [userName, setUserName] = React.useState<string | undefined>('Super')
  const settings = useThemeConfig((state) => state.settings)
  return (
    <>
      <ThemeLayout
        title="QuiAI UI"
        themeConfig={<ThemeConfig defaultOpen userName={userName} />}
        userName={userName}
        onLogin={() => setUserName('Super')}
        onLogout={() => setUserName(undefined)}
        groupLabel="主题预览"
        pages={pages}
        active={active}
        onNavigate={navigate}
      >
        <section className="max-w-2xl rounded-lg bg-card p-5 shadow-sm">
          {active === 'config' ? (
            <pre className="text-sm break-all whitespace-pre-wrap">
              {JSON.stringify(settings, null, 2)}
            </pre>
          ) : (
            <>
              <h1 className="flex items-center gap-2 font-semibold">
                <span className="size-5 rounded bg-primary" />
                {settings.themeColor}
              </h1>
              <div aria-hidden className="my-5 flex h-10 overflow-hidden rounded">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className="flex-1 bg-primary" style={{ opacity: (i + 1) / 10 }} />
                ))}
              </div>
              <button
                type="button"
                className="rounded bg-primary px-4 py-2 text-primary-foreground"
                onClick={() => navigate('config')}
              >
                查看配置文件
              </button>
            </>
          )}
        </section>
      </ThemeLayout>
      <Toaster richColors />
    </>
  )
}
