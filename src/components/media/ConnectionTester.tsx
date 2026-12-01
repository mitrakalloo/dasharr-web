import { AlertCircle, CheckCircle2, PlugZap } from 'lucide-react'

import type { ConnectionTestState } from '@/components/media/ConnectionTester.helpers'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

export interface ConnectionTesterProps {
  state: ConnectionTestState
  onTest: () => void
  compact?: boolean
  label?: string
  className?: string
}

export function ConnectionTester({
  state,
  onTest,
  compact = false,
  label = 'Test connection',
  className,
}: ConnectionTesterProps) {
  return (
    <div className={cn('space-y-2.5', className)}>
      <Button
        type="button"
        variant="secondary"
        size={compact ? 'sm' : 'default'}
        loading={state.status === 'loading'}
        onClick={onTest}
      >
        <PlugZap className="size-4" aria-hidden />
        {state.status === 'loading' ? 'Testing…' : label}
      </Button>

      {state.status === 'success' ? (
        <div className="flex items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--color-success)]/25 bg-[var(--color-success-muted)] px-3 py-2 text-xs font-medium text-[var(--color-success)]">
          <span className="inline-flex min-w-0 items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden />
            <span className="truncate">Connected · v{state.version}</span>
          </span>
          <span className="tabular shrink-0 rounded-full bg-black/20 px-2 py-0.5 text-[11px]">
            {state.latencyMs}ms
          </span>
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div className="space-y-1 rounded-[var(--radius-lg)] border border-[var(--color-destructive)]/25 bg-[var(--color-destructive-muted)] px-3 py-2.5 text-xs text-[var(--color-destructive)]">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4 shrink-0" aria-hidden />
            <span>{state.message}</span>
          </div>
          {state.hint ? <p className="pl-6 text-[11px] opacity-90">{state.hint}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
