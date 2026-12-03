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
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <button
        type="button"
        onClick={() => onSelectFilter('downloading')}
        className={cn(
          'magnetic panel min-w-0 cursor-pointer rounded-[var(--radius-xl)] px-3 py-2.5 text-left transition-[transform,border-color,background-color] duration-[var(--duration-fast)] active:scale-[0.98] sm:px-3.5 sm:py-3',
          filter === 'downloading' && 'border-[var(--color-success)]/50',
        )}
      >
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted-foreground)] sm:gap-1.5 sm:tracking-[0.14em]">
          <ArrowDown className="size-3 shrink-0 text-[var(--color-success)]" aria-hidden />
          <span className="truncate">Speed</span>
        </div>
        <p className="tabular mt-1.5 text-sm font-semibold text-[var(--color-success)] sm:text-lg">
          <SpeedValue value={downloadSpeed} />
        </p>
        {uploadSpeed > 0 ? (
          <p className="tabular mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-[var(--color-muted-foreground)]">
            <ArrowUp className="size-2.5 shrink-0" aria-hidden />
            <span>{uploadSpeed.toFixed(1)} MB/s</span>
          </p>
        ) : null}
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter('active')}
        className={cn(
          'magnetic panel min-w-0 cursor-pointer rounded-[var(--radius-xl)] px-3 py-2.5 text-left transition-[transform,border-color,background-color] duration-[var(--duration-fast)] active:scale-[0.98] sm:px-3.5 sm:py-3',
          filter === 'active' && 'border-[var(--color-primary)]/50',
        )}
      >
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted-foreground)] sm:gap-1.5 sm:tracking-[0.14em]">
          <Activity className="size-3 shrink-0 text-[var(--color-primary)]" aria-hidden />
          <span className="truncate">Active</span>
        </div>
        <p className="tabular mt-1.5 text-sm font-semibold text-[var(--color-foreground)] sm:text-lg">
          {activeCount}
        </p>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter('seeding')}
        className={cn(
          'magnetic panel min-w-0 cursor-pointer rounded-[var(--radius-xl)] px-3 py-2.5 text-left transition-[transform,border-color,background-color] duration-[var(--duration-fast)] active:scale-[0.98] sm:px-3.5 sm:py-3',
          filter === 'seeding' && 'border-[var(--color-success)]/50',
        )}
      >
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted-foreground)] sm:gap-1.5 sm:tracking-[0.14em]">
          <Upload className="size-3 shrink-0 text-[var(--color-success)]" aria-hidden />
          <span className="truncate">Seeding</span>
        </div>
        <p className="tabular mt-1.5 text-sm font-semibold text-[var(--color-foreground)] sm:text-lg">
          {seedingCount}
        </p>
      </button>
    </div>
  )
}
