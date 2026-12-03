import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Clock, Globe, X } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { TautulliUserSummary } from '@/features/activity/tautulli.helpers'
import type { TautulliHistoryEntry } from '@/lib/services/tautulli'

interface TautulliHistoryListProps {
  entries: TautulliHistoryEntry[]
  selectedUser: TautulliUserSummary | null
  loading: boolean
  destinationForTitle: (rawTitle?: string) => string
  onClearUser: () => void
}

export function TautulliHistoryList({
  entries,
  selectedUser,
  loading,
  destinationForTitle,
  onClearUser,
}: TautulliHistoryListProps) {
  const playbackBreakdown = useMemo(() => {
    let direct = 0
    let transcode = 0
    for (const entry of entries) {
      if ((entry.transcode_decision ?? '').toLowerCase().includes('transcode')) transcode++
      else if (entry.transcode_decision) direct++
    }
    return { direct, transcode }
  }, [entries])

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SectionHeader
          title={selectedUser ? `Watched by ${selectedUser.label}` : 'Recent watch history'}
          description={
            selectedUser && entries.length > 0
              ? `${playbackBreakdown.direct} direct · ${playbackBreakdown.transcode} transcoded in recent history`
              : undefined
          }
          count={entries.length}
        />
        {selectedUser ? (
          <button
            type="button"
            onClick={onClearUser}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
          >
            <X className="size-3" aria-hidden />
            Show all users
          </button>
        ) : null}
      </div>

      {loading && entries.length === 0 ? (
        <div className="space-y-2">
          <div className="skeleton h-14 rounded-[var(--radius-xl)]" />
          <div className="skeleton h-14 rounded-[var(--radius-xl)]" />
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          compact
          icon={<Clock className="size-5" aria-hidden />}
          title={selectedUser ? `No recent plays for ${selectedUser.label}` : 'No recent watch history'}
          description="Completed and in-progress views will appear here."
        />
      ) : (
        <div className="panel divide-y divide-[var(--color-hairline)] overflow-hidden rounded-[var(--radius-2xl)]">
          {entries.map((entry, idx) => {
            const lookupName = entry.grandparent_title || entry.title || entry.full_title
            const displayTitle = entry.full_title || entry.title || 'Unknown title'
            const when = entry.started
              ? new Date(entry.started * 1000).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : ''
            const isTranscode = (entry.transcode_decision ?? '').toLowerCase().includes('transcode')

            return (
              <Link
                key={`${entry.id ?? entry.reference_id ?? idx}-${idx}`}
                to={destinationForTitle(lookupName)}
                className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--color-hover)]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--color-foreground)] group-hover:text-[var(--color-primary)]">
                    {displayTitle}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--color-muted-foreground)]">
                    {entry.friendly_name || entry.user || 'User'}
                    {entry.player ? ` · ${entry.player}` : ''}
                    {when ? ` · ${when}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {entry.transcode_decision ? (
                    <Badge tone={isTranscode ? 'warning' : 'success'} className="hidden sm:inline-flex">
                      <Globe className="mr-1 inline size-3" aria-hidden />
                      {isTranscode ? 'Transcode' : 'Direct'}
                    </Badge>
                  ) : null}
                  {entry.percent_complete !== undefined ? (
                    <span className="tabular text-xs font-medium text-[var(--color-muted-foreground)]">
                      {Math.round(entry.percent_complete)}%
                    </span>
                  ) : null}
                  <ChevronRight className="size-4 text-[var(--color-muted-foreground)] transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
