'use client'

import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogClose,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogContent,
} from '@/components/ui/alert-dialog'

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
    <AlertDialog
      open={open ?? localOpen}
      onOpenChange={(next) => {
        if (!pending) changeOpen(next)
      }}
    >
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogContent
        data-testid={testId}
        initialFocus={() => {
          setError('')
          return true
        }}
        className="block max-h-[90dvh] w-[calc(100%-2rem)] overflow-auto border bg-background text-foreground shadow-xl ring-0 data-[size=default]:max-w-sm data-[size=default]:sm:max-w-sm"
        overlayClassName="fixed inset-0 z-50 bg-black/45"
      >
        <AlertDialogTitle className="text-base font-semibold">{title}</AlertDialogTitle>
        <AlertDialogDescription className="mt-2 text-sm leading-6 wrap-break-word text-muted-foreground">
          {description}
        </AlertDialogDescription>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <AlertDialogClose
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
      </AlertDialogContent>
    </AlertDialog>
  )
}
