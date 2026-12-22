'use client'

import * as React from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { cn } from '@/lib/utils'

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
  function changeOpen(next: boolean) {
    setLocalOpen(next)
    onOpenChange?.(next)
  }
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')

  return (
    <Dialog.Root
      open={open ?? localOpen}
      onOpenChange={(next) => {
        if (!pending) changeOpen(next)
      }}
    >
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/45" />
        <Dialog.Popup
          data-testid={testId}
          initialFocus={() => {
            setError('')
            return true
          }}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-1/2 overflow-auto rounded-xl border bg-background p-6 text-foreground shadow-xl',
            className,
          )}
        >
          <Dialog.Title className="pr-7 text-base font-semibold">{title}</Dialog.Title>
          <Dialog.Description
            className={description ? 'mt-1 text-sm text-muted-foreground' : 'sr-only'}
          >
            {description ?? '填写表单后提交'}
          </Dialog.Description>
          <form
            className="mt-5 space-y-5"
            aria-busy={pending}
            onSubmit={async (event) => {
              event.preventDefault()
              if (pending) return
              const values = new FormData(event.currentTarget)
              setError('')
              setPending(true)
              try {
                await onSubmit(values)
                changeOpen(false)
              } catch (reason) {
                setError(reason instanceof Error ? reason.message : '提交失败，请重试')
              } finally {
                setPending(false)
              }
            }}
          >
            <fieldset className="grid min-w-0 gap-4 text-sm" disabled={pending}>
              {children}
            </fieldset>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Dialog.Close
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
          <Dialog.Close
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
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
