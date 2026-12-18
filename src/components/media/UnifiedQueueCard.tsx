import { AlertTriangle, Users } from 'lucide-react'

import { UnifiedQueueActions } from '@/components/media/UnifiedQueueActions'
import { Badge } from '@/components/ui/Badge'
import { PosterThumb } from '@/components/ui/PosterThumb'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SpeedValue } from '@/components/ui/SpeedValue'
import type { DemoQueueItem } from '@/data/demoDashboard'
import { SwipeableQueueRow } from '@/features/queue/SwipeableQueueRow'
import { useLiveSpeed } from '@/hooks/useLiveSpeed'
import { cn } from '@/lib/cn'
import { parseSpeedMBps } from '@/lib/parseSpeed'
import { serviceAccent } from '@/lib/serviceColors'

export interface UnifiedQueueCardProps {
  item: DemoQueueItem
  dense?: boolean
  onOpen?: () => void
  onPause?: () => void
  onRemove?: () => void
  onRetry?: () => void
  onApprove?: () => void
  onDecline?: () => void
}

export function UnifiedQueueCard({
  item,
  dense = false,
  onOpen,
  onPause,
  onRemove,
  onRetry,
  onApprove,
  onDecline,
}: UnifiedQueueCardProps) {
  const primaryService = item.arrService ?? item.service
  const accent = serviceAccent(primaryService)
  const live = item.status === 'downloading' && !item.warningKind
  const seeding = item.status === 'seeding'
  const speed = useLiveSpeed(parseSpeedMBps(item.speed), live)
  const paused = item.status === 'paused'
  const hasWarning = Boolean(item.warningKind)
  const barColor = hasWarning ? 'var(--color-destructive)' : accent
  const pauseAction = item.canPause ? onPause : undefined
  const retryAction = item.canRetry ? onRetry : undefined
  const removeAction = item.canRemove ? onRemove : undefined

  return (
    <SwipeableQueueRow
      paused={paused}
      onPauseToggle={pauseAction}
      onRetry={retryAction}
      onRemove={removeAction}
    >
      <article
        className={cn(
          'magnetic panel group relative overflow-hidden rounded-[var(--radius-xl)] p-3.5',
          dense && 'p-3',
          hasWarning && 'border-[var(--color-destructive)]/40',
        )}
      >
        <span
          className="absolute bottom-0 left-0 top-0 w-[3px]"
          style={{ backgroundColor: barColor }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onOpen}
          disabled={!onOpen}
          className={cn(
            'flex w-full gap-3 pl-1 text-left',
            onOpen ? 'cursor-pointer' : 'cursor-default',
          )}
        >
          <PosterThumb
            src={item.poster}
            label={item.title}
            accent={accent}
            className={cn('h-[74px] w-[50px]', dense && 'h-16 w-11')}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1">
              <Badge color={accent}>{primaryService}</Badge>
              {item.clientName && item.clientName.toLowerCase() !== primaryService ? (
                <Badge color={serviceAccent(item.clientName.toLowerCase())}>{item.clientName}</Badge>
              ) : null}
              <Badge>{item.quality}</Badge>
              {item.indexerName ? <Badge>{item.indexerName}</Badge> : null}
            </div>
            <h3 className="mt-1.5 truncate text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
              {item.title}
            </h3>
            <p className="truncate text-xs text-[var(--color-muted-foreground)]">{item.subtitle}</p>
          </div>
        </button>

        {item.warningMessage ? (
          <div className="mt-2.5 ml-1 flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-destructive)]/30 bg-[var(--color-destructive-muted)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--color-destructive)]">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.warningMessage}</span>
          </div>
        ) : null}

        <div className="mt-3 pl-1">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="tabular font-semibold text-[var(--color-foreground)]">
              {seeding ? 'Seeding' : `${item.progress}%`}
            </span>
            <span className="tabular truncate text-[var(--color-muted-foreground)]">
              {seeding ? (
                <>
                  {item.uploadSpeed ? `↑ ${item.uploadSpeed}` : '↑ 0 B/s'}
                  {typeof item.ratio === 'number' ? `  ${item.ratio.toFixed(2)}×` : ''}
                </>
              ) : (
                <>
                  {speed !== null && live ? <SpeedValue value={speed} /> : item.speed} · ETA{' '}
                  {item.eta}
                </>
              )}
            </span>
          </div>
          <ProgressBar value={item.progress} color={barColor} live={live} />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 pl-1">
          <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--color-muted-foreground)]">
            <span className="tabular truncate">{item.size}</span>
            {typeof item.seeds === 'number' ? (
              <span className="tabular inline-flex shrink-0 items-center gap-1">
                <Users className="size-3" aria-hidden="true" />
                {item.seeds}/{item.peers ?? 0}
              </span>
            ) : null}
          </div>
          <UnifiedQueueActions
            paused={paused}
            onPause={pauseAction}
            onRetry={retryAction}
            onRemove={removeAction}
            onApprove={onApprove}
            onDecline={onDecline}
          />
        </div>
      </article>
    </SwipeableQueueRow>
  )
}
