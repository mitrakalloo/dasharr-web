import { Link } from 'react-router-dom'
import { Tv, XCircle } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { DemoQueueItem } from '@/data/demoDashboard'

interface TautulliLiveStreamsProps {
  items: DemoQueueItem[]
  destinationForTitle: (rawTitle?: string) => string
  onRequestTerminate: (item: DemoQueueItem) => void
}

export function TautulliLiveStreams({
  items,
  destinationForTitle,
  onRequestTerminate,
}: TautulliLiveStreamsProps) {
  return (
    <section className="space-y-3">
      <SectionHeader title="Live streams" count={items.length} />
      {items.length === 0 ? (
        <EmptyState
          compact
          icon={<Tv className="size-5" aria-hidden />}
          title="No active streams"
          description="Live Plex sessions appear here automatically as people start watching."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {items.map((session) => {
            const isTranscode = (session.quality ?? '').toLowerCase().includes('transcode')
            return (
              <div
                key={session.id}
                className="panel space-y-3 rounded-[var(--radius-2xl)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={isTranscode ? 'warning' : 'success'} dot>
                        {session.quality || 'Streaming'}
                      </Badge>
                      {session.speed ? <Badge tone="neutral">{session.speed}</Badge> : null}
                    </div>
                    <Link
                      to={destinationForTitle(session.title)}
                      className="mt-1.5 block truncate text-base font-semibold tracking-tight hover:text-[var(--color-primary)]"
                    >
                      {session.title}
                    </Link>
                    <p className="truncate text-xs text-[var(--color-muted-foreground)]">
                      {session.subtitle}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onRequestTerminate(session)}
                    aria-label={`Terminate ${session.title}`}
                  >
                    <XCircle className="size-4 text-[var(--color-destructive)]" aria-hidden />
                  </Button>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="tabular font-semibold">{session.progress}%</span>
                    <span className="text-[var(--color-muted-foreground)]">{session.eta}</span>
                  </div>
                  <ProgressBar value={session.progress} color="var(--color-info)" live />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
