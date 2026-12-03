import { useCallback, useEffect, useMemo, useState } from 'react'

import { titlePath } from '@/data/demoTitles'
import {
  deriveUserStats,
  type TautulliUserSummary,
} from '@/features/activity/tautulli.helpers'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useLibraryBrowse } from '@/hooks/useLibraryBrowse'
import { useTautulliSessions } from '@/hooks/useTautulliSessions'
import {
  getTautulliHistory,
  getTautulliHomeStats,
  getTautulliUsersTable,
  type TautulliHistoryEntry,
  type TautulliHomeStat,
  type TautulliUserStat,
} from '@/lib/services/tautulli'
import { useConfigStore } from '@/stores/configStore'

export function useTautulliActivity() {
  const { hydrated, has } = useConfiguredStack()
  const settings = useConfigStore((state) => state.settings)
  const tautulli = useConfigStore((state) =>
    state.services.find((s) => s.enabled && s.type === 'tautulli'),
  )
  const sessions = useTautulliSessions(Boolean(tautulli))
  const library = useLibraryBrowse(Boolean(tautulli))

  const [history, setHistory] = useState<TautulliHistoryEntry[]>([])
  const [userHistory, setUserHistory] = useState<TautulliHistoryEntry[] | null>(null)
  const [stats, setStats] = useState<TautulliHomeStat[]>([])
  const [usersTable, setUsersTable] = useState<TautulliUserStat[]>([])
  const [selectedUserKey, setSelectedUserKey] = useState<string | null>(null)
  const [loadingExtra, setLoadingExtra] = useState(false)
  const [loadingUserHistory, setLoadingUserHistory] = useState(false)

  const loadExtra = useCallback(async () => {
    if (!tautulli) return
    setLoadingExtra(true)
    try {
      const [hist, homeStats, users] = await Promise.all([
        getTautulliHistory(settings, tautulli, 40).catch(() => []),
        getTautulliHomeStats(settings, tautulli).catch(() => []),
        getTautulliUsersTable(settings, tautulli, 30).catch(() => []),
      ])
      setHistory(hist)
      setStats(homeStats.filter((stat) => stat.rows && stat.rows.length > 0))
      setUsersTable(users)
    } finally {
      setLoadingExtra(false)
    }
  }, [settings, tautulli])

  useEffect(() => {
    void loadExtra()
  }, [loadExtra])

  const users = useMemo(
    () => deriveUserStats(usersTable, history),
    [usersTable, history],
  )

  const selectedUser: TautulliUserSummary | null = useMemo(
    () => users.find((u) => u.key === selectedUserKey) ?? null,
    [users, selectedUserKey],
  )

  useEffect(() => {
    if (!tautulli || !selectedUser?.userId) {
      setUserHistory(null)
      return
    }
    let cancelled = false
    setLoadingUserHistory(true)
    void getTautulliHistory(settings, tautulli, 40, selectedUser.userId)
      .then((rows) => {
        if (!cancelled) setUserHistory(rows)
      })
      .catch(() => {
        if (!cancelled) setUserHistory(null)
      })
      .finally(() => {
        if (!cancelled) setLoadingUserHistory(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedUser, settings, tautulli])

  const visibleHistory = useMemo(() => {
    if (!selectedUser) return history
    if (userHistory) return userHistory
    const needle = selectedUser.label.toLowerCase()
    return history.filter((entry) => {
      if (selectedUser.userId && entry.user_id === selectedUser.userId) return true
      const name = (entry.friendly_name || entry.user || '').toLowerCase()
      return name === needle
    })
  }, [history, selectedUser, userHistory])

  const selectUserByName = useCallback(
    (name: string, userId?: number) => {
      const normalized = name.trim().toLowerCase()
      const match = users.find(
        (u) =>
          (userId && u.userId === userId) || u.label.toLowerCase() === normalized,
      )
      if (match) {
        setSelectedUserKey((prev) => (prev === match.key ? null : match.key))
      }
    },
    [users],
  )

  const libraryByTitle = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of library.items) {
      map.set(item.title.toLowerCase(), item.titleId)
    }
    return map
  }, [library.items])

  const destinationForTitle = useCallback(
    (rawTitle?: string): string => {
      if (!rawTitle) return '/search'
      const match = libraryByTitle.get(rawTitle.trim().toLowerCase())
      return match ? titlePath(match) : `/search?q=${encodeURIComponent(rawTitle)}`
    },
    [libraryByTitle],
  )

  const refreshAll = useCallback(() => {
    sessions.refresh()
    void loadExtra()
  }, [loadExtra, sessions])

  return {
    hydrated,
    hasTautulli: has('tautulli') && Boolean(tautulli),
    sessions,
    users,
    selectedUser,
    selectUser: (key: string | null) =>
      setSelectedUserKey((prev) => (prev === key ? null : key)),
    selectUserByName,
    stats,
    visibleHistory,
    loadingExtra,
    loadingUserHistory,
    destinationForTitle,
    refreshAll,
  }
}
