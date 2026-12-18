import { Activity, ArrowDown, ArrowUp, Upload } from 'lucide-react'

import { SpeedValue } from '@/components/ui/SpeedValue'
import type { QueueFilter } from '@/features/queue/useQueuePage'
import { cn } from '@/lib/cn'

interface QueueStatsGridProps {
  downloadSpeed: number
  uploadSpeed: number
  activeCount: number
  seedingCount: number
  filter: QueueFilter
  onSelectFilter: (filter: QueueFilter) => void
}

export function QueueStatsGrid({
  downloadSpeed,
  uploadSpeed,
  activeCount,
  seedingCount,
  filter,
  onSelectFilter,
}: QueueStatsGridProps) {
  return (
    <div className="panel grid grid-cols-3 divide-x divide-[var(--color-hairline)] overflow-hidden rounded-[var(--radius-xl)]">
      <button
        type="button"
        onClick={() => onSelectFilter('downloading')}
        className={cn(
          'relative min-w-0 cursor-pointer px-3.5 py-3 text-left transition-colors hover:bg-[var(--color-hover)] sm:px-5 sm:py-3.5',
          filter === 'downloading' && 'bg-[var(--color-hover)]',
        )}
      >
        {filter === 'downloading' ? (
          <span
            className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-success)]"
            aria-hidden="true"
          />
        ) : null}
        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)]">
          <ArrowDown className="size-3.5 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
          <span className="truncate">Download speed</span>
        </div>
        <p className="font-display tabular mt-1.5 text-base font-bold text-[var(--color-success)] sm:text-2xl">
          <SpeedValue value={downloadSpeed} />
        </p>
        {uploadSpeed > 0 ? (
          <p className="tabular mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-[var(--color-muted-foreground)]">
            <ArrowUp className="size-2.5 shrink-0" aria-hidden="true" />
            <span>{uploadSpeed.toFixed(1)} MB/s</span>
          </p>
        ) : null}
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter('active')}
        className={cn(
          'relative min-w-0 cursor-pointer px-3.5 py-3 text-left transition-colors hover:bg-[var(--color-hover)] sm:px-5 sm:py-3.5',
          filter === 'active' && 'bg-[var(--color-hover)]',
        )}
      >
        {filter === 'active' ? (
          <span
            className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-primary)]"
            aria-hidden="true"
          />
        ) : null}
        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)]">
          <Activity className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="truncate">Active queue</span>
        </div>
        <p className="font-display tabular mt-1.5 text-base font-bold text-[var(--color-foreground)] sm:text-2xl">
          {activeCount}
        </p>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter('seeding')}
        className={cn(
          'relative min-w-0 cursor-pointer px-3.5 py-3 text-left transition-colors hover:bg-[var(--color-hover)] sm:px-5 sm:py-3.5',
          filter === 'seeding' && 'bg-[var(--color-hover)]',
        )}
      >
        {filter === 'seeding' ? (
          <span
            className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-success)]"
            aria-hidden="true"
          />
        ) : null}
        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)]">
          <Upload className="size-3.5 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
          <span className="truncate">Seeding</span>
        </div>
        <p className="font-display tabular mt-1.5 text-base font-bold text-[var(--color-foreground)] sm:text-2xl">
          {seedingCount}
        </p>
      </button>
    </div>
  )
}
