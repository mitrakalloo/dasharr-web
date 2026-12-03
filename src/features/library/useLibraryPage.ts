import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { titlePath } from '@/data/demoTitles'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useLibraryBrowse, type LibraryItem } from '@/hooks/useLibraryBrowse'
import { parseLiveTitleId } from '@/lib/liveTitleId'
import {
  commandRadarrMoviesSearch,
  grabRadarrRelease,
  searchRadarrMovieReleases,
} from '@/lib/services/radarr'
import { commandSonarrSeriesSearch, type ArrRelease } from '@/lib/services/sonarr'
import { useConfigStore } from '@/stores/configStore'

export type LibrarySortKey = 'title' | 'added' | 'size' | 'year' | 'rating'
export type LibraryStatusFilter = 'all' | 'monitored' | 'missing'
export type LibraryViewMode = 'grid' | 'list'

export function useLibraryPage() {
  const navigate = useNavigate()
  const { isDemo, hydrated } = useConfiguredStack()
  const settings = useConfigStore((state) => state.settings)
  const services = useConfigStore((state) => state.services)
  const library = useLibraryBrowse(!isDemo)
  const [params, setParams] = useSearchParams()
  const [pickerItem, setPickerItem] = useState<LibraryItem | null>(null)
  const [busyAutoId, setBusyAutoId] = useState<string | null>(null)

  const query = params.get('q') ?? ''
  const serviceFilter = params.get('service') ?? 'all'
  const sortParam = params.get('sort')
  const sort: LibrarySortKey =
    sortParam === 'added' ||
    sortParam === 'size' ||
    sortParam === 'year' ||
    sortParam === 'rating'
      ? sortParam
      : 'title'
  const statusParam = params.get('status')
  const statusFilter: LibraryStatusFilter =
    statusParam === 'monitored' || statusParam === 'missing' ? statusParam : 'all'
  const view: LibraryViewMode = params.get('view') === 'list' ? 'list' : 'grid'

  const updateParam = useCallback(
    (key: string, value: string, defaultValue = '') => {
      const next = new URLSearchParams(params)
      if (!value || value === defaultValue) next.delete(key)
      else next.set(key, value)
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  const resetFilters = useCallback(() => {
    setParams(new URLSearchParams(), { replace: true })
  }, [setParams])

  const serviceOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of library.items) {
      counts.set(item.service, (counts.get(item.service) ?? 0) + 1)
    }
    const entries = Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b))
    return [
      { value: 'all', label: 'All', count: library.items.length },
      ...entries.map(([service, count]) => ({
        value: service,
        label: service.charAt(0).toUpperCase() + service.slice(1),
        count,
      })),
    ]
  }, [library.items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = library.items.filter((item) => {
      if (serviceFilter !== 'all' && item.service !== serviceFilter) return false
      if (statusFilter === 'monitored' && !item.monitored) return false
      if (statusFilter === 'missing' && (item.hasFile || !item.monitored)) return false
      if (q && !item.title.toLowerCase().includes(q)) return false
      return true
    })

    return list.slice().sort((a, b) => {
      if (sort === 'size') return b.sizeOnDisk - a.sizeOnDisk || a.title.localeCompare(b.title)
      if (sort === 'year') return (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title)
      if (sort === 'rating')
        return (b.rating ?? 0) - (a.rating ?? 0) || a.title.localeCompare(b.title)
      if (sort === 'added') {
        const aTime = a.added ? Date.parse(a.added) : 0
        const bTime = b.added ? Date.parse(b.added) : 0
        return bTime - aTime || a.title.localeCompare(b.title)
      }
      return a.title.localeCompare(b.title)
    })
  }, [library.items, query, serviceFilter, statusFilter, sort])

  const handleManualSearch = useCallback(
    (item: LibraryItem) => {
      if (item.service === 'radarr') {
        setPickerItem(item)
        return
      }
      navigate(`${titlePath(item.titleId)}?manual=1`)
    },
    [navigate],
  )

  const handleAutoSearch = useCallback(
    async (item: LibraryItem) => {
      const parsed = parseLiveTitleId(item.titleId)
      const service = services.find((entry) => entry.enabled && entry.type === item.service)
      if (!parsed || !service) return
      setBusyAutoId(item.id)
      try {
        if (item.service === 'radarr') {
          await commandRadarrMoviesSearch(settings, service, [parsed.numericId])
        } else if (item.service === 'sonarr') {
          await commandSonarrSeriesSearch(settings, service, parsed.numericId)
        } else {
          return
        }
        toast.success(`Auto-search queued for ${item.title}`, {
          action: { label: 'Activity', onClick: () => navigate('/queue') },
        })
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Auto-search failed')
      } finally {
        setBusyAutoId(null)
      }
    },
    [navigate, services, settings],
  )

  const loadPickerReleases = useCallback(async (): Promise<ArrRelease[]> => {
    if (!pickerItem) return []
    const parsed = parseLiveTitleId(pickerItem.titleId)
    const service = services.find((entry) => entry.enabled && entry.type === 'radarr')
    if (!parsed || !service) return []
    return searchRadarrMovieReleases(settings, service, parsed.numericId)
  }, [pickerItem, services, settings])

  const grabPickerRelease = useCallback(
    async (release: ArrRelease) => {
      const service = services.find((entry) => entry.enabled && entry.type === 'radarr')
      if (!service) return
      await grabRadarrRelease(settings, service, release)
      toast.success(`Grabbed ${release.title}`, {
        action: { label: 'Activity', onClick: () => navigate('/queue') },
      })
    },
    [navigate, services, settings],
  )

  return {
    isDemo,
    hydrated,
    library,
    query,
    serviceFilter,
    sort,
    statusFilter,
    view,
    serviceOptions,
    filtered,
    hasActiveFilters:
      Boolean(query) || serviceFilter !== 'all' || statusFilter !== 'all' || sort !== 'title',
    pickerItem,
    setPickerItem,
    busyAutoId,
    updateParam,
    resetFilters,
    openTitle: (item: LibraryItem) => navigate(titlePath(item.titleId)),
    handleManualSearch,
    handleAutoSearch,
    loadPickerReleases,
    grabPickerRelease,
  }
}
