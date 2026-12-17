import * as React from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface ActionButtonProps extends React.ComponentProps<typeof Button> {
  /** Shows a loading spinner and disables interaction while true. */
  loading?: boolean
  /** Optional keyboard shortcut label rendered as a compact kbd pill (e.g. "⌘S"). */
  shortcut?: string
}

export function ActionButton({
  loading = false,
  shortcut,
  disabled,
  className,
  children,
  ...props
}: ActionButtonProps) {
  return (
    <Button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn("h-8 gap-1.5 px-2.5 text-xs font-medium", className)}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {shortcut ? (
        <kbd className="pointer-events-none ml-1 inline-flex h-4 items-center rounded border border-current/20 bg-current/10 px-1 font-mono text-[10px] leading-none opacity-75">
          {shortcut}
        </kbd>
      ) : null}
    </Button>
  )
}
