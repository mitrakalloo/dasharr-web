import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import {
  DEMO_HEALTH,
  DEMO_QUEUE,
  DEMO_SEERR_REQUESTS,
  type DemoQueueItem,
  type DemoSeerrRequest,
} from '@/data/demoDashboard'
import { useArrHealthWarnings } from '@/hooks/useArrHealthWarnings'
import { useDiskSpace } from '@/hooks/useDiskSpace'
import { usePolling } from '@/hooks/usePolling'
import { getBazarrWantedEpisodes, getBazarrWantedMovies } from '@/lib/services/bazarr'
import { useConfigStore } from '@/stores/configStore'
import type { ServiceType } from '@/types/config'

export interface AttentionItem {
  id: string
  kind: 'request' | 'stalled' | 'import' | 'warning'
  service: ServiceType | string
  title: string
  detail: string
  poster?: string
  primaryLabel: string
  secondaryLabel?: string
  onPrimary: () => void | Promise<void>
  onSecondary?: () => void | Promise<void>
}

interface UseAttentionItemsOptions {
  isDemo: boolean
  queueItems: DemoQueueItem[]
  seerrRequests: DemoSeerrRequest[]
  onRetryQueue: (item: DemoQueueItem) => Promise<void> | void
  onBlocklistQueue: (item: DemoQueueItem) => Promise<void> | void
  onApproveRequest: (id: string) => Promise<void> | void
  onDeclineRequest: (id: string) => Promise<void> | void
}

export function useAttentionItems({
  isDemo,
  queueItems,
  seerrRequests,
  onRetryQueue,
  onBlocklistQueue,
  onApproveRequest,
  onDeclineRequest,
}: UseAttentionItemsOptions) {
  const navigate = useNavigate()
  const settings = useConfigStore((s) => s.settings)
  const bazarr = useConfigStore((s) =>
    s.services.find((service) => service.enabled && service.type === 'bazarr'),
  )
  const arrHealth = useArrHealthWarnings(!isDemo)
  const disk = useDiskSpace(!isDemo)
  const bazarrMissing = usePolling(
    `bazarr-missing:${bazarr?.id ?? 'none'}`,
    async () => {
      if (!bazarr) return 0
      const [eps, movies] = await Promise.all([
        getBazarrWantedEpisodes(settings, bazarr).catch(() => []),
        getBazarrWantedMovies(settings, bazarr).catch(() => []),
      ])
      return eps.length + movies.length
    },
    120_000,
    !isDemo && Boolean(bazarr),
  )
  const [dismissed, setDismissed] = useState<Record<string, true>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  const items = useMemo<AttentionItem[]>(() => {
    const list: AttentionItem[] = []
    const run = async (id: string, fn: () => Promise<void> | void, dismiss = false) => {
      setBusyId(id)
      try {
        await fn()
        if (dismiss) setDismissed((prev) => ({ ...prev, [id]: true }))
      } finally {
        setBusyId(null)
      }
    }

    const activeQueue = isDemo ? DEMO_QUEUE : queueItems
    for (const q of activeQueue) {
      if (!q.warningKind) continue
      const id = `attn-q-${q.id}`
      if (dismissed[id]) continue
      const isImport = q.warningKind === 'import'
      list.push({
        id,
        kind: isImport ? 'import' : 'stalled',
        service: q.arrService ?? q.service,
        title: q.title,
        detail: q.warningMessage ?? (isImport ? 'Needs manual import' : 'Transfer stalled'),
        poster: q.poster || undefined,
        primaryLabel: isImport ? 'Import' : 'Recheck',
        secondaryLabel: q.arrService || q.canRemove ? 'Blocklist' : undefined,
        onPrimary: () =>
          isImport
            ? navigate('/manual-import')
            : run(id, async () => {
                if (isDemo) toast.success(`Force recheck sent for ${q.title}`)
                else await onRetryQueue(q)
              }),
        onSecondary:
          q.arrService || q.canRemove
            ? () =>
                run(
                  id,
                  async () => {
                    if (isDemo) toast.success(`Blocklisted & queued search for ${q.title}`)
                    else await onBlocklistQueue(q)
                  },
                  true,
                )
            : undefined,
      })
    }

    const pending = (isDemo ? DEMO_SEERR_REQUESTS : seerrRequests)
      .filter((req) => req.status === 'pending')
      .slice(0, 3)

    for (const req of pending) {
      const id = `attn-req-${req.id}`
      if (dismissed[id]) continue
      list.push({
        id,
        kind: 'request',
        service: 'seerr',
        title: `${req.title}${req.year ? ` (${req.year})` : ''}`,
        detail: `${req.requestedBy} · ${req.quality}`,
        poster: req.poster || undefined,
        primaryLabel: 'Approve',
        secondaryLabel: 'Decline',
        onPrimary: () =>
          run(
            id,
            async () => {
              if (isDemo) toast.success(`Approved ${req.title}`)
              else await onApproveRequest(req.id)
            },
            true,
          ),
        onSecondary: () =>
          run(
            id,
            async () => {
              if (isDemo) toast.message(`Declined ${req.title}`)
              else await onDeclineRequest(req.id)
            },
            true,
          ),
      })
    }

    if (isDemo) {
      for (const issue of DEMO_HEALTH.issues) {
        const id = `attn-h-${issue.id}`
        if (dismissed[id]) continue
        list.push({
          id,
          kind: 'warning',
          service: issue.service,
          title: issue.title,
          detail: issue.detail,
          primaryLabel: 'Check Indexers',
          onPrimary: () => navigate('/indexers'),
        })
      }
    } else {
      for (const warning of arrHealth.warnings.slice(0, 3)) {
        const id = `attn-w-${warning.id}`
        if (dismissed[id]) continue
        list.push({
          id,
          kind: 'warning',
          service: warning.serviceType,
          title: `${warning.serviceName} · ${warning.source}`,
          detail: warning.message,
          primaryLabel: 'Inspect',
          onPrimary: () => navigate(`/service/${warning.serviceId}`),
        })
      }

      if (disk.status === 'success') {
        for (const volume of disk.data) {
          const freeTb = Math.max(0, volume.totalTb - volume.usedTb)
          const usedRatio = volume.totalTb > 0 ? volume.usedTb / volume.totalTb : 0
          if (usedRatio < 0.9 && freeTb >= 0.1) continue
          const id = `attn-disk-${volume.id}`
          if (dismissed[id]) continue
          list.push({
            id,
            kind: 'warning',
            service: 'unraid',
            title: `Low storage · ${volume.label}`,
            detail: `${freeTb < 0.1 ? `${Math.round(freeTb * 1024)} GB` : `${freeTb.toFixed(2)} TB`} free (${Math.round(usedRatio * 100)}% used)`,
            primaryLabel: 'Cleanup',
            onPrimary: () => navigate('/storage'),
          })
        }
      }

      if (bazarrMissing.status === 'success' && bazarrMissing.data > 0 && !dismissed['attn-bazarr']) {
        list.push({
          id: 'attn-bazarr',
          kind: 'warning',
          service: 'bazarr',
          title: `${bazarrMissing.data} missing subtitle${bazarrMissing.data === 1 ? '' : 's'}`,
          detail: 'Episodes & movies awaiting subtitle download',
          primaryLabel: 'Subtitles',
          onPrimary: () => navigate('/subtitles'),
        })
      }
    }

    return list
  }, [
    arrHealth.warnings,
    bazarrMissing,
    disk,
    dismissed,
    isDemo,
    navigate,
    onApproveRequest,
    onBlocklistQueue,
    onDeclineRequest,
    onRetryQueue,
    queueItems,
    seerrRequests,
  ])

  return { items, busyId }
}
