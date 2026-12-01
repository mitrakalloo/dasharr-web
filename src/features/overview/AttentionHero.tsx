import { AlertTriangle, CheckCircle2, Inbox, RotateCcw } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { AttentionItem } from '@/features/overview/useAttentionItems'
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
              Stack clear
            </p>
            <p className="truncate text-xs text-[var(--color-muted-foreground)]">
              No stalled transfers, import warnings, or pending requests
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
      className="panel space-y-3 rounded-[var(--radius-2xl)] border-[var(--color-destructive)]/25 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[var(--color-destructive)] beacon-pulse" aria-hidden />
          <h2 className="font-display text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
            Attention required
          </h2>
        </div>
        <Badge tone="danger" className="tabular">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </Badge>
      </div>

      <div className="space-y-2.5">
        {items.slice(0, 4).map((item) => {
          const accent =
            item.kind === 'warning' || item.kind === 'stalled'
              ? '#EF4444'
              : serviceAccent(item.service)
          const busy = busyId === item.id

          return (
            <div
              key={item.id}
              className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)]"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${accent} 16%, transparent)`,
                    color: accent,
                  }}
                >
                  {kindIcon(item.kind)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge color={serviceAccent(item.service)}>{item.service}</Badge>
                    <p className="truncate text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-muted-foreground)]">
                    {item.detail}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant={item.kind === 'request' ? 'primary' : 'soft'}
                  loading={busy}
                  onClick={() => void item.onPrimary()}
                  className="min-h-[var(--tap)] flex-1 text-xs sm:flex-initial"
                >
                  {item.primaryLabel}
                </Button>
                {item.secondaryLabel && item.onSecondary ? (
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void item.onSecondary?.()}
                    className="min-h-[var(--tap)] flex-1 text-xs sm:flex-initial"
                  >
                    {item.secondaryLabel}
                  </Button>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
