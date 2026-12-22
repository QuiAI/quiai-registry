import * as React from 'react'
import { ArrowLeft, FileQuestion, ServerCrash, ShieldAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const exceptions = {
  403: {
    icon: ShieldAlert,
    title: '访问受限',
    description: '当前账号没有访问此页面的权限，请联系管理员。',
  },
  404: {
    icon: FileQuestion,
    title: '找不到页面',
    description: '页面可能已移动或删除，请检查访问地址。',
  },
  500: {
    icon: ServerCrash,
    title: '服务暂时不可用',
    description: '服务器处理请求时遇到问题，请稍后重试。',
  },
}

export interface ExceptionPageProps {
  status: keyof typeof exceptions
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  homeHref?: string
  className?: string
}

export function ExceptionPage({
  status,
  title,
  description,
  actions,
  homeHref = '/',
  className,
}: ExceptionPageProps) {
  const { icon: Icon, ...entry } = exceptions[status]
  return (
    <section
      data-testid="exception-page"
      className={cn('flex flex-col items-center gap-3 px-3 py-10 text-center', className)}
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon aria-hidden className="size-6" />
        <span className="font-mono text-3xl font-semibold tracking-tight">{status}</span>
      </div>
      <h2 className="text-xl font-semibold">{title ?? entry.title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description ?? entry.description}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {actions ?? (
          <Button
            size="sm"
            nativeButton={false}
            render={
              <a href={homeHref}>
                <ArrowLeft />
                回到首页
              </a>
            }
          />
        )}
      </div>
    </section>
  )
}
