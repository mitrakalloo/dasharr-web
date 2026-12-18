import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronRight, Inbox, X } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PosterThumb } from '@/components/ui/PosterThumb'
import type { DemoSeerrRequest } from '@/data/demoDashboard'
import { serviceAccent } from '@/lib/serviceColors'

interface PendingRequestsBannerProps {
  requests: DemoSeerrRequest[]
  onApprove?: (id: string) => Promise<void>
  onDecline?: (id: string) => Promise<void>
}

export function PendingRequestsBanner({
  requests,
  onApprove,
  onDecline,
}: PendingRequestsBannerProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const accent = serviceAccent('seerr')

  if (requests.length === 0) return null

  async function run(id: string, kind: 'approve' | 'decline') {
    const handler = kind === 'approve' ? onApprove : onDecline
    if (!handler || busyKey) return
    setBusyKey(`${id}:${kind}`)
    try {
      await handler(id)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Request action failed')
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <section
      aria-label="Pending Seerr approvals"
      className="panel relative overflow-hidden rounded-[var(--radius-xl)]"
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-hairline)] pl-5 pr-4 py-2.5">
        <div className="flex items-center gap-2">
          <Inbox className="size-4" style={{ color: accent }} aria-hidden="true" />
          <span className="text-xs font-semibold tracking-tight text-[var(--color-foreground)]">
            Waiting for approval
          </span>
          <Badge color={accent} className="tabular">
            {requests.length}
          </Badge>
        </div>
        <Link
          to="/requests"
          className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
        >
          Review all
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="divide-y divide-[var(--color-hairline)]">
        {requests.slice(0, 3).map((request) => (
          <div key={request.id} className="flex items-center gap-3 pl-5 pr-4 py-2.5">
            <PosterThumb
              src={request.poster}
              label={request.title}
              accent={accent}
              className="h-11 w-8 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--color-foreground)]">
                {request.title}
                {request.year ? (
                  <span className="font-normal text-[var(--color-muted-foreground)]">
                    {' '}
                    ({request.year})
                  </span>
                ) : null}
              </p>
              <p className="truncate text-xs text-[var(--color-muted-foreground)]">
                {request.requestedBy} — {request.type === 'tv' ? 'Series' : 'Movie'}
                {request.quality ? ` (${request.quality})` : ''}
              </p>
            </div>

            {onApprove || onDecline ? (
              <div className="flex shrink-0 items-center gap-1.5">
                {onApprove ? (
                  <Button
                    size="sm"
                    variant="soft"
                    loading={busyKey === `${request.id}:approve`}
                    disabled={busyKey !== null}
                    onClick={() => void run(request.id, 'approve')}
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    Approve
                  </Button>
                ) : null}
                {onDecline ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Decline ${request.title}`}
                    loading={busyKey === `${request.id}:decline`}
                    disabled={busyKey !== null}
                    onClick={() => void run(request.id, 'decline')}
                  >
                    <X className="size-4 text-[var(--color-destructive)]" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
