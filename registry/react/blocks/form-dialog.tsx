'use client'

import * as React from 'react'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogTitle,
  DialogDescription,
  DialogContent,
} from '@/components/ui/dialog'

export interface FormDialogProps {
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  submitLabel?: string
  onSubmit: (values: FormData) => void | Promise<void>
  className?: string
  testId?: string
}

export function FormDialog({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  children,
  submitLabel = '保存',
  onSubmit,
  className,
  testId = 'form-dialog',
}: FormDialogProps) {
  const [localOpen, setLocalOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')
  const [errorVisible, setErrorVisible] = React.useState(false)
  const isOpen = open ?? localOpen
  function changeOpen(next: boolean) {
    setLocalOpen(next)
    // 关闭时清空本次打开周期的报错，保证下次打开是干净状态。
    if (!next) {
      setError('')
      setErrorVisible(false)
    }
    onOpenChange?.(next)
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next) => {
        if (!pending) changeOpen(next)
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent
        data-testid={testId}
        className={cn(
          'block max-h-[90dvh] max-w-md overflow-auto border bg-background text-foreground shadow-xl ring-0',
          className,
        )}
        overlayClassName="fixed inset-0 z-50 bg-black/45"
        showCloseButton={false}
      >
        <DialogTitle className="pr-7 text-base font-semibold">{title}</DialogTitle>
        <DialogDescription
          className={description ? 'mt-1 text-sm text-muted-foreground' : 'sr-only'}
        >
          {description ?? '填写表单后提交'}
        </DialogDescription>
        <form
          className="mt-5 flex flex-col gap-5"
          aria-busy={pending}
          onSubmit={async (event) => {
            event.preventDefault()
            if (pending) return
            const values = new FormData(event.currentTarget)
            setError('')
            setErrorVisible(false)
            setPending(true)
            try {
              await onSubmit(values)
              changeOpen(false)
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : '提交失败，请重试')
              setErrorVisible(true)
            } finally {
              setPending(false)
            }
          }}
        >
          <fieldset className="grid min-w-0 gap-4 text-sm" disabled={pending}>
            {children}
          </fieldset>
          {errorVisible && error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={pending}>
                  取消
                </Button>
              }
            />
            <Button type="submit" disabled={pending}>
              {pending && <Loading iconOnly />}
              {submitLabel}
            </Button>
          </div>
        </form>
        <DialogClose
          render={
            <Button
              type="button"
              aria-label="关闭"
              disabled={pending}
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4 size-8 text-muted-foreground"
            >
              <X />
            </Button>
          }
        />
      </DialogContent>
    </Dialog>
  )
}
