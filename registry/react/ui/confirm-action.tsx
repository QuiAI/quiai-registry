'use client'

import * as React from 'react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'

export interface ConfirmActionProps {
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  description: React.ReactNode
  confirmLabel?: string
  destructive?: boolean
  onConfirm: () => void | Promise<void>
  testId?: string
}

export function ConfirmAction({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = '确认',
  destructive = false,
  onConfirm,
  testId = 'confirm-action',
}: ConfirmActionProps) {
  const [localOpen, setLocalOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')
  function changeOpen(next: boolean) {
    setLocalOpen(next)
    onOpenChange?.(next)
  }

  async function confirm() {
    if (pending) return
    setError('')
    setPending(true)
    try {
      await onConfirm()
      changeOpen(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '操作失败，请重试')
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog.Root
      open={open ?? localOpen}
      onOpenChange={(next) => {
        if (!pending) changeOpen(next)
      }}
    >
      {trigger && <AlertDialog.Trigger render={trigger} />}
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/45" />
        <AlertDialog.Popup
          data-testid={testId}
          initialFocus={() => {
            setError('')
            return true
          }}
          className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm -translate-1/2 overflow-auto rounded-xl border bg-background p-6 text-foreground shadow-xl"
        >
          <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 break-words text-muted-foreground">
            {description}
          </AlertDialog.Description>
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Close
              render={
                <Button type="button" variant="outline" disabled={pending}>
                  取消
                </Button>
              }
            />
            <Button
              type="button"
              variant={destructive ? 'destructive' : 'default'}
              aria-busy={pending}
              disabled={pending}
              onClick={confirm}
            >
              {pending && <Loading iconOnly />}
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
