import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { DEMO_SEERR_REQUESTS, type DemoSeerrRequest } from '@/data/demoDashboard'
import { titlePath } from '@/data/demoTitles'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useSeerrRequests } from '@/hooks/useSeerrRequests'

export type SeerrFilter = 'pending' | 'approved' | 'declined' | 'all'

export function useSeerrRequestsPage() {
  const navigate = useNavigate()
  const { isDemo, has, hydrated } = useConfiguredStack()
  const live = useSeerrRequests(!isDemo && has('seerr'))
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState<DemoSeerrRequest | null>(null)

  const statusParam = params.get('status')
  const filter: SeerrFilter =
    statusParam === 'approved' || statusParam === 'declined' || statusParam === 'all'
      ? statusParam
      : 'pending'

  function setFilter(next: SeerrFilter) {
    const nextParams = new URLSearchParams(params)
    if (next === 'pending') nextParams.delete('status')
    else nextParams.set('status', next)
    setParams(nextParams, { replace: true })
  }

  const source = useMemo(
    () => (isDemo ? DEMO_SEERR_REQUESTS : live.status === 'success' ? live.data : []),
    [isDemo, live],
  )

  const counts = useMemo(() => {
    let pending = 0
    let approved = 0
    let declined = 0
    for (const item of source) {
      if (item.status === 'pending') pending++
      else if (item.status === 'approved') approved++
      else if (item.status === 'declined') declined++
    }
    return { pending, approved, declined, all: source.length }
  }, [source])

  const items = useMemo(
    () => (filter === 'all' ? source : source.filter((item) => item.status === filter)),
    [filter, source],
  )

  const filterOptions = useMemo(
    () => [
      { value: 'pending' as const, label: 'Pending', count: counts.pending },
      { value: 'approved' as const, label: 'Approved', count: counts.approved },
      { value: 'declined' as const, label: 'Declined', count: counts.declined },
      { value: 'all' as const, label: 'All', count: counts.all },
    ],
    [counts],
  )

  return {
    isDemo,
    hasSeerr: has('seerr'),
    hydrated,
    live,
    filter,
    setFilter,
    counts,
    items,
    filterOptions,
    selected,
    setSelected,
    openTitle: (titleId: string) => navigate(titlePath(titleId)),
  }
}
