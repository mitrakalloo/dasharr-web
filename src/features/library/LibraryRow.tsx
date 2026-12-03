import { ChevronRight, Loader2, Search, Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { PosterThumb } from '@/components/ui/PosterThumb'
import type { LibraryItem } from '@/hooks/useLibraryBrowse'
import { formatBytes } from '@/lib/format'
import { serviceAccent } from '@/lib/serviceColors'

interface LibraryRowProps {
  item: LibraryItem
  busyAuto: boolean
  onOpen: (item: LibraryItem) => void
  onManualSearch: (item: LibraryItem) => void
  onAutoSearch: (item: LibraryItem) => void
}

export function LibraryRow({
  item,
  busyAuto,
  onOpen,
  onManualSearch,
  onAutoSearch,
}: LibraryRowProps) {
  const canQuickSearch = item.service === 'radarr' || item.service === 'sonarr'

  return (
    <div className="flex items-center gap-2 px-4 py-2.5 transition-colors hover:bg-[var(--color-hover)]">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left active:scale-[0.998]"
      >
        <PosterThumb
          src={item.poster}
          label={item.title}
          accent={serviceAccent(item.service)}
          className="h-11 w-8 shrink-0 rounded-lg"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-foreground)] group-hover:text-[var(--color-primary)]">
            {item.title}
          </p>
          <p className="truncate text-xs text-[var(--color-muted-foreground)]">
            {item.subtitle}
            {item.year ? ` · ${item.year}` : ''}
            {item.sizeOnDisk > 0 ? ` · ${formatBytes(item.sizeOnDisk)}` : ''}
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <Badge color={serviceAccent(item.service)}>{item.service}</Badge>
          <Badge tone={item.hasFile ? 'success' : item.monitored ? 'warning' : 'neutral'}>
            {item.episodeCount
              ? `${item.episodeFileCount ?? 0}/${item.episodeCount} eps`
              : item.hasFile
                ? 'Downloaded'
                : item.monitored
                  ? 'Missing'
                  : 'Unmonitored'}
          </Badge>
        </div>
      </button>

      {canQuickSearch ? (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`Manual release search for ${item.title}`}
            title="Manual release search"
            onClick={() => onManualSearch(item)}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-muted-foreground)] transition hover:text-[var(--color-foreground)] active:scale-95"
          >
            <Search className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            disabled={busyAuto}
            aria-label={`Auto-search ${item.title}`}
            title="Trigger automatic search"
            onClick={() => onAutoSearch(item)}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary-muted)] text-[var(--color-primary)] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
          >
            {busyAuto ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-3.5" aria-hidden />
            )}
          </button>
        </div>
      ) : null}

      <button
        type="button"
        aria-label={`Open ${item.title}`}
        onClick={() => onOpen(item)}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center text-[var(--color-muted-foreground)]/60 hover:text-[var(--color-foreground)]"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
