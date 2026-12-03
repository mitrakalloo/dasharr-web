import { Link } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'

import { SectionHeader } from '@/components/ui/SectionHeader'
import { formatWatchDuration } from '@/features/activity/tautulli.helpers'
import type { TautulliHomeStat } from '@/lib/services/tautulli'

interface TautulliHighlightsProps {
  stats: TautulliHomeStat[]
  destinationForTitle: (rawTitle?: string) => string
  onSelectUserByName: (name: string, userId?: number) => void
}

export function TautulliHighlights({
  stats,
  destinationForTitle,
  onSelectUserByName,
}: TautulliHighlightsProps) {
  if (stats.length === 0) return null

  return (
    <section className="space-y-3">
      <SectionHeader
        title="30-day highlights"
        description="Top titles and viewers from Tautulli"
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {stats.slice(0, 6).map((stat) => (
          <div
            key={stat.stat_id}
            className="panel space-y-2.5 rounded-[var(--radius-2xl)] p-4"
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-[var(--color-primary)]" aria-hidden />
              <h3 className="font-display text-sm font-semibold tracking-tight">
                {stat.stat_title}
              </h3>
            </div>
            <div className="divide-y divide-[var(--color-hairline)]">
              {stat.rows.slice(0, 5).map((row, idx) => {
                const titleLabel = row.title || row.friendly_name || row.user || 'Item'
                const isTitleStat = Boolean(row.title)
                const userName = row.friendly_name || row.user
                const metric =
                  row.total_plays !== undefined
                    ? `${row.total_plays} plays`
                    : row.total_duration
                      ? formatWatchDuration(row.total_duration)
                      : ''

                const content = (
                  <div className="flex items-center justify-between gap-2 py-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="tabular w-4 text-[var(--color-muted-foreground)]">
                        {idx + 1}.
                      </span>
                      <span className="truncate font-medium text-[var(--color-foreground)]">
                        {titleLabel}
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-[var(--color-muted-foreground)]">
                      {metric}
                    </span>
                  </div>
                )

                if (isTitleStat) {
                  return (
                    <Link
                      key={`${stat.stat_id}-${idx}`}
                      to={destinationForTitle(row.title)}
                      className="block rounded transition-colors hover:bg-[var(--color-hover)] hover:px-1.5"
                    >
                      {content}
                    </Link>
                  )
                }

                if (userName) {
                  return (
                    <button
                      key={`${stat.stat_id}-${idx}`}
                      type="button"
                      onClick={() => onSelectUserByName(userName, row.user_id)}
                      className="block w-full cursor-pointer rounded text-left transition-colors hover:bg-[var(--color-hover)] hover:px-1.5"
                    >
                      {content}
                    </button>
                  )
                }

                return <div key={`${stat.stat_id}-${idx}`}>{content}</div>
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
