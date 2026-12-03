import { ChevronRight, Loader2, Search, Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { PosterThumb } from '@/components/ui/PosterThumb'
import type { LibraryItem } from '@/hooks/useLibraryBrowse'
import { formatBytes } from '@/lib/format'
import { serviceAccent } from '@/lib/serviceColors'

interface LibraryCardProps {
  item: LibraryItem
  busyAuto: boolean
  onOpen: (item: LibraryItem) => void
  onManualSearch: (item: LibraryItem) => void
  onAutoSearch: (item: LibraryItem) => void
}

export function LibraryCard({
  item,
  busyAuto,
  onOpen,
  onManualSearch,
  onAutoSearch,
}: LibraryCardProps) {
  const canQuickSearch = item.service === 'radarr' || item.service === 'sonarr'

  return (
    <article className="panel magnetic flex flex-col justify-between gap-2.5 rounded-[var(--radius-2xl)] p-3">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group flex w-full cursor-pointer items-center gap-3 text-left transition active:scale-[0.99]"
      >
        <PosterThumb
          src={item.poster}
          label={item.title}
          accent={serviceAccent(item.service)}
          className="h-[76px] w-[52px] rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge color={serviceAccent(item.service)}>{item.service}</Badge>
            {!item.monitored ? <Badge tone="neutral">Unmonitored</Badge> : null}
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-[var(--color-foreground)] transition-colors group-hover:text-[var(--color-primary)]">
            {item.title}
          </p>
          <p className="mt-0.5 truncate tabular text-xs text-[var(--color-muted-foreground)]">
            {item.year ? `${item.year} · ` : ''}
            {item.sizeOnDisk > 0
              ? formatBytes(item.sizeOnDisk)
              : item.hasFile
                ? 'On disk'
                : 'Missing'}
            {item.episodeCount ? ` · ${item.episodeFileCount ?? 0}/${item.episodeCount}` : ''}
          </p>
        </div>
        <ChevronRight
          className="size-4 shrink-0 text-[var(--color-muted-foreground)]/50 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-foreground)]"
          aria-hidden="true"
        />
      </button>

      {canQuickSearch ? (
        <div className="grid grid-cols-2 gap-1.5 border-t border-[var(--color-hairline)] pt-2">
          <button
            type="button"
            onClick={() => onManualSearch(item)}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2.5 text-xs font-medium text-[var(--color-foreground)] transition hover:bg-[var(--color-hover)] active:scale-95"
          >
            <Search className="size-3.5 text-[var(--color-muted-foreground)]" aria-hidden />
            Manual
          </button>
          <button
            type="button"
            disabled={busyAuto}
            onClick={() => onAutoSearch(item)}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-lg)] border border-[var(--color-primary)]/25 bg-[var(--color-primary-muted)] px-2.5 text-xs font-medium text-[var(--color-primary)] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
          >
            {busyAuto ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-3.5" aria-hidden />
            )}
            Auto-search
          </button>
        </div>
      ) : null}
    </article>
  )
}
