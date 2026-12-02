import { AlertTriangle, Check, CheckCircle2, Inbox, RotateCcw, X } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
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
  if (kind === 'request') return <Inbox className="size-4" aria-hidden />
  if (kind === 'stalled') return <RotateCcw className="size-4" aria-hidden />
  return <AlertTriangle className="size-4" aria-hidden />
}

export function AttentionHero({ items, busyId }: AttentionHeroProps) {
  if (items.length === 0) {
    return (
      <div className="panel flex items-center justify-between gap-3 rounded-[var(--radius-2xl)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-muted)] text-[var(--color-success)]">
            <CheckCircle2 className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
              All clear
            </p>
            <p className="truncate text-xs text-[var(--color-muted-foreground)]">
              No stalled transfers, warnings, or pending requests
            </p>
          </div>
        </div>
        <Badge tone="success" dot>
          Healthy
        </Badge>
      </div>
    )
  }

  return (
    <section
      aria-label="Attention required"
      className="panel overflow-hidden rounded-[var(--radius-2xl)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-hairline)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[var(--color-destructive)] beacon-pulse" aria-hidden />
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted-foreground)]">
            Needs attention
          </h2>
        </div>
        <span className="tabular text-xs font-semibold text-[var(--color-foreground)]">
          {items.length}
        </span>
      </div>

      <div className="divide-y divide-[var(--color-hairline)]">
        {items.slice(0, 4).map((item) => {
          const serviceColor = serviceAccent(item.service)
          const busy = busyId === item.id
          const isRequest = item.kind === 'request'

          return (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3">
              {item.poster ? (
                <PosterThumb
                  src={item.poster}
                  label={item.title}
                  accent={serviceColor}
                  className="h-12 w-8 shrink-0 rounded-[var(--radius-sm)]"
                />
              ) : (
                <span
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${serviceColor} 15%, transparent)`,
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
                    aria-hidden
                  />
                  <span className="capitalize">{item.service}</span>
                  <span>·</span>
                  <span className="truncate">{item.detail}</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void item.onPrimary()}
                  className={cn(
                    'inline-flex min-h-[var(--tap)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-[transform,background-color,border-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] active:scale-95 disabled:opacity-50',
                    isRequest
                      ? 'border-[var(--color-success)]/35 bg-[var(--color-success-muted)] text-[var(--color-success)] hover:bg-[var(--color-success)]/20'
                      : 'border-[var(--color-primary)]/30 bg-[var(--color-primary-muted)] text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]',
                  )}
                >
                  {isRequest ? <Check className="size-3.5" aria-hidden /> : null}
                  <span>{busy ? '…' : item.primaryLabel}</span>
                </button>
                {item.secondaryLabel && item.onSecondary ? (
                  <IconButton
                    label={item.secondaryLabel}
                    tone="danger"
                    disabled={busy}
                    onClick={() => void item.onSecondary?.()}
                  >
                    <X className="size-4" />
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
