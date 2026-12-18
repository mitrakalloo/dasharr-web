import { AlertTriangle, Check, Inbox, RotateCcw, X } from 'lucide-react'

import { IconButton } from '@/components/ui/IconButton'
import { PosterThumb } from '@/components/ui/PosterThumb'
import type { AttentionItem } from '@/features/overview/useAttentionItems'
import { cn } from '@/lib/cn'
import { serviceAccent } from '@/lib/serviceColors'

interface AttentionHeroProps {
  items: AttentionItem[]
  busyId: string | null
}

function kindIcon(kind: AttentionItem['kind']) {
  if (kind === 'request') return <Inbox className="size-4" aria-hidden="true" />
  if (kind === 'stalled') return <RotateCcw className="size-4" aria-hidden="true" />
  return <AlertTriangle className="size-4" aria-hidden="true" />
}

export function AttentionHero({ items, busyId }: AttentionHeroProps) {
  if (items.length === 0) return null

  return (
    <section
      aria-label="Attention required"
      className="panel relative overflow-hidden rounded-[var(--radius-xl)]"
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[var(--color-destructive)]"
        aria-hidden="true"
      />
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-hairline)] pl-5 pr-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="size-2 rounded-full bg-[var(--color-destructive)] beacon-pulse"
            aria-hidden="true"
          />
          <h2 className="font-display text-sm font-bold tracking-tight text-[var(--color-foreground)]">
            Needs attention
          </h2>
        </div>
        <span className="tabular rounded-[var(--radius-sm)] border border-[var(--color-destructive)]/30 bg-[var(--color-destructive-muted)] px-1.5 py-0.5 text-xs font-semibold text-[var(--color-destructive)]">
          {items.length}
        </span>
      </div>

      <div className="divide-y divide-[var(--color-hairline)]">
        {items.slice(0, 4).map((item) => {
          const serviceColor = serviceAccent(item.service)
          const busy = busyId === item.id
          const isRequest = item.kind === 'request'

          return (
            <div key={item.id} className="flex items-center gap-3 pl-5 pr-4 py-3">
              {item.poster ? (
                <PosterThumb
                  src={item.poster}
                  label={item.title}
                  accent={serviceColor}
                  className="h-12 w-8 shrink-0"
                />
              ) : (
                <span
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${serviceColor} 14%, transparent)`,
                    color: serviceColor,
                  }}
                >
                  {kindIcon(item.kind)}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
                  {item.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[var(--color-muted-foreground)]">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: serviceColor }}
                    aria-hidden="true"
                  />
                  <span className="capitalize">{item.service}</span>
                  <span>—</span>
                  <span className="truncate">{item.detail}</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void item.onPrimary()}
                  className={cn(
                    'inline-flex min-h-[var(--tap)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-md)] border px-3 text-xs font-semibold transition-colors disabled:opacity-50',
                    isRequest
                      ? 'border-[var(--color-success)]/35 bg-[var(--color-success-muted)] text-[var(--color-success)] hover:bg-[var(--color-success)]/20'
                      : 'border-[var(--color-primary)]/35 bg-[var(--color-primary-muted)] text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]',
                  )}
                >
                  {isRequest ? <Check className="size-3.5" aria-hidden="true" /> : null}
                  <span>{busy ? '…' : item.primaryLabel}</span>
                </button>
                {item.secondaryLabel && item.onSecondary ? (
                  <IconButton
                    label={item.secondaryLabel}
                    tone="danger"
                    disabled={busy}
                    onClick={() => void item.onSecondary?.()}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </IconButton>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
