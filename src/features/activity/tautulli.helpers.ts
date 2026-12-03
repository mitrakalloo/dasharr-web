import type {
  TautulliHistoryEntry,
  TautulliUserStat,
} from '@/lib/services/tautulli'

export interface TautulliUserSummary {
  key: string
  userId?: number
  label: string
  plays: number
  duration: number
  lastPlayed?: string
  lastSeen?: number
}

export function formatWatchDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '0m'
  const mins = Math.round(seconds / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs >= 48) {
    const days = Math.floor(hrs / 24)
    const remHrs = hrs % 24
    return remHrs > 0 ? `${days}d ${remHrs}h` : `${days}d`
  }
  const rem = mins % 60
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`
}

export function formatRelativeSeen(unixSeconds?: number): string {
  if (!unixSeconds || unixSeconds <= 0) return ''
  const diffSec = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds)
  if (diffSec < 60) return 'Just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
  const days = Math.floor(diffSec / 86400)
  if (days < 14) return `${days}d ago`
  return new Date(unixSeconds * 1000).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })
}

export function deriveUserStats(
  usersTable: TautulliUserStat[],
  history: TautulliHistoryEntry[],
): TautulliUserSummary[] {
  if (usersTable.length > 0) {
    return usersTable
      .filter((row) => (row.plays ?? 0) > 0 || row.last_seen)
      .map((row, idx): TautulliUserSummary => {
        const label = row.friendly_name || row.username || `User ${idx + 1}`
        return {
          key: row.user_id ? `id:${row.user_id}` : `name:${label.toLowerCase()}`,
          userId: row.user_id,
          label,
          plays: Number(row.plays ?? 0),
          duration: Number(row.duration ?? 0),
          lastPlayed: row.last_played || undefined,
          lastSeen: row.last_seen ? Number(row.last_seen) : undefined,
        }
      })
      .sort((a, b) => b.plays - a.plays || (b.lastSeen ?? 0) - (a.lastSeen ?? 0))
  }

  const byKey = new Map<string, TautulliUserSummary>()
  for (const entry of history) {
    const label = entry.friendly_name || entry.user
    if (!label) continue
    const key = entry.user_id ? `id:${entry.user_id}` : `name:${label.toLowerCase()}`
    const prev = byKey.get(key)
    const seen = entry.stopped ?? entry.started ?? entry.date
    const title = entry.full_title || entry.title
    if (!prev) {
      byKey.set(key, {
        key,
        userId: entry.user_id,
        label,
        plays: 1,
        duration: entry.duration ?? 0,
        lastPlayed: title,
        lastSeen: seen,
      })
    } else {
      prev.plays += 1
      prev.duration += entry.duration ?? 0
      if (seen && (!prev.lastSeen || seen > prev.lastSeen)) {
        prev.lastSeen = seen
        prev.lastPlayed = title || prev.lastPlayed
      }
    }
  }
  return Array.from(byKey.values()).sort(
    (a, b) => b.plays - a.plays || (b.lastSeen ?? 0) - (a.lastSeen ?? 0),
  )
}
