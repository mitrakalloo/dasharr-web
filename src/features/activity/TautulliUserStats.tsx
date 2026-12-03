import { Users, X } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { SectionHeader } from '@/components/ui/SectionHeader'
import {
  formatRelativeSeen,
  formatWatchDuration,
  type TautulliUserSummary,
} from '@/features/activity/tautulli.helpers'
import { cn } from '@/lib/cn'

interface TautulliUserStatsProps {
  users: TautulliUserSummary[]
  selectedUserKey: string | null
  onSelectUser: (key: string | null) => void
}

export function TautulliUserStats({
  users,
  selectedUserKey,
  onSelectUser,
}: TautulliUserStatsProps) {
  if (users.length === 0) return null

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <SectionHeader
          title="Users & viewing stats"
          description="Tap a user to inspect what they watch"
          count={users.length}
        />
        {selectedUserKey ? (
          <button
            type="button"
            onClick={() => onSelectUser(null)}
            className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
          >
            <X className="size-3" aria-hidden />
            All users
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {users.slice(0, 9).map((user) => {
          const active = selectedUserKey === user.key
          const initial = user.label.trim().charAt(0).toUpperCase() || 'U'
          const seen = formatRelativeSeen(user.lastSeen)

          return (
            <button
              key={user.key}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectUser(user.key)}
              className={cn(
                'panel flex cursor-pointer items-start gap-3 rounded-[var(--radius-2xl)] p-3.5 text-left transition active:scale-[0.99]',
                active
                  ? 'border-[var(--color-primary)]/55 bg-[var(--color-primary-muted)]/45 ring-1 ring-[var(--color-primary)]/30'
                  : 'hover:border-[var(--color-border-strong)]',
              )}
            >
              <span
                className={cn(
                  'inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold',
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'bg-[var(--color-info-muted)] text-[var(--color-info)]',
                )}
              >
                {initial}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-[var(--color-foreground)]">
                    {user.label}
                  </p>
                  {seen ? (
                    <span className="shrink-0 text-[11px] text-[var(--color-muted-foreground)]">
                      {seen}
                    </span>
                  ) : null}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge tone={active ? 'primary' : 'neutral'} className="tabular">
                    <Users className="mr-1 inline size-2.5" aria-hidden />
                    {user.plays} {user.plays === 1 ? 'play' : 'plays'}
                  </Badge>
                  {user.duration > 0 ? (
                    <span className="tabular text-xs text-[var(--color-muted-foreground)]">
                      {formatWatchDuration(user.duration)}
                    </span>
                  ) : null}
                </div>

                {user.lastPlayed ? (
                  <p className="mt-1.5 truncate text-xs text-[var(--color-muted-foreground)]">
                    Last: {user.lastPlayed}
                  </p>
                ) : null}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
