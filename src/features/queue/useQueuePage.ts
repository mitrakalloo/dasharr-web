import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { mapSeerrRequestItem } from '@/features/queue/queue.mappers'
import { DEMO_QUEUE, type DemoQueueItem } from '@/data/demoDashboard'
import { titlePath } from '@/data/demoTitles'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useDownloadQueue, type QueueRemoveOptions } from '@/hooks/useDownloadQueue'
import { useSeerrRequests } from '@/hooks/useSeerrRequests'
import { useTautulliSessions } from '@/hooks/useTautulliSessions'

export const QUEUE_FILTERS = [
  'active',
  'downloading',
  'seeding',
  'paused',
  'queued',
  'requests',
  'watching',
  'all',
] as const

export type QueueFilter = (typeof QUEUE_FILTERS)[number]

const PAGE_SIZE = 40

function dedupeQueue(items: DemoQueueItem[]): DemoQueueItem[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = `${item.service}:${item.title}:${item.size}:${item.status}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function itemRank(item: DemoQueueItem): number {
  if (item.warningKind) return 0
  if (item.status === 'downloading') return 1
  if (item.status === 'paused') return 2
  if (item.status === 'queued') return 3
  if (item.status === 'request') return 4
  if (item.status === 'watching') return 5
  return 6
}

function isQueueFilter(value: string | null): value is QueueFilter {
  return Boolean(value && (QUEUE_FILTERS as readonly string[]).includes(value))
}

export function useQueuePage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { isDemo, hydrated, has, needsSetup } = useConfiguredStack()
  const live = useDownloadQueue(!isDemo)
  const requests = useSeerrRequests(!isDemo && has('seerr'))
  const watching = useTautulliSessions(!isDemo && has('tautulli'))
  const [filter, setFilterState] = useState<QueueFilter>('active')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState<DemoQueueItem | null>(null)

  useEffect(() => {
    const fromUrl = params.get('filter')
    if (isQueueFilter(fromUrl)) setFilterState(fromUrl)
  }, [params])

  function setFilter(value: QueueFilter) {
    setFilterState(value)
    setLimit(PAGE_SIZE)
    const next = new URLSearchParams(params)
    if (value === 'active') next.delete('filter')
    else next.set('filter', value)
    setParams(next, { replace: true })
  }

  const requestItems = useMemo(() => {
    if (isDemo || requests.status !== 'success') return []
    return requests.data
      .filter((item) => item.status === 'pending')
      .map(mapSeerrRequestItem)
  }, [isDemo, requests])

  const source = useMemo(() => {
    const combined = isDemo
      ? DEMO_QUEUE
      : dedupeQueue([...live.items, ...requestItems, ...watching.items])
    return [...combined].sort((a, b) => itemRank(a) - itemRank(b))
  }, [isDemo, live.items, requestItems, watching.items])

  const canShowQueue =
    isDemo || live.hasSources || requestItems.length > 0 || watching.hasSources

  const filteredAll = useMemo(() => {
    const byLane = source.filter((item) => {
      if (filter === 'all') return true
      if (filter === 'active') return item.status !== 'seeding'
      if (filter === 'requests') return item.status === 'request'
      if (filter === 'watching') return item.status === 'watching'
      return item.status === filter
    })
    const needle = query.trim().toLowerCase()
    if (!needle) return byLane
    return byLane.filter((item) =>
      `${item.title} ${item.subtitle} ${item.service} ${item.arrService ?? ''} ${item.indexerName ?? ''} ${item.quality}`
        .toLowerCase()
        .includes(needle),
    )
  }, [filter, query, source])

  const items = useMemo(() => filteredAll.slice(0, limit), [filteredAll, limit])
  const hasMore = filteredAll.length > limit

  const visibleFilters = QUEUE_FILTERS.filter((value) => {
    if (value === 'requests') return isDemo || has('seerr')
    if (value === 'watching') return isDemo || has('tautulli')
    return true
  })

  function openItem(item: DemoQueueItem) {
    if (item.titleId) {
      navigate(titlePath(item.titleId))
      return
    }
    if (item.status === 'request') {
      navigate('/requests')
      return
    }
    setSelected(item)
  }

  function handleRemove(item: DemoQueueItem, options?: QueueRemoveOptions) {
    if (item.status === 'watching') {
      void watching.terminate(item)
      return
    }
    void live.removeItem(item, options)
  }

  function approveRequest(item: DemoQueueItem) {
    if (!item.clientItemId) return
    void requests.approve(item.clientItemId)
  }

  function declineRequest(item: DemoQueueItem) {
    if (!item.clientItemId) return
    void requests.decline(item.clientItemId)
  }

  return {
    isDemo,
    needsSetup,
    hydrated,
    live,
    filter,
    setFilter,
    query,
    setQuery,
    selected,
    setSelected,
    source,
    items,
    totalFiltered: filteredAll.length,
    hasMore,
    loadMore: () => setLimit((prev) => prev + PAGE_SIZE),
    canShowQueue,
    visibleFilters,
    openItem,
    handleRemove,
    approveRequest,
    declineRequest,
  }
}
