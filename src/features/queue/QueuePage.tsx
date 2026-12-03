import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Gauge, Pause, Play, Search } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSkeleton } from '@/components/ui/PageSkeleton'
import type { DemoQueueItem } from '@/data/demoDashboard'
import { QueueFilterBar } from '@/features/queue/QueueFilterBar'
import { QueueItemCard } from '@/features/queue/QueueItemCard'
import { QueueItemSheet } from '@/features/queue/QueueItemSheet'
import { QueueStatsGrid } from '@/features/queue/QueueStatsGrid'
import { useQueuePage, type QueueFilter } from '@/features/queue/useQueuePage'
import {
  useAggregateDownloadSpeed,
  useAggregateUploadSpeed,
} from '@/hooks/useAggregateDownloadSpeed'
import {
  getQbitSpeedMode,
  qbitPauseAll,
  qbitResumeAll,
  toggleQbitAltSpeed,
} from '@/lib/services/qbittorrent'
import { sabPause, sabResume } from '@/lib/services/sabnzbd'
import { useConfigStore } from '@/stores/configStore'

const TORRENT_CLIENTS = new Set(['qbittorrent', 'transmission', 'deluge'])

export function QueuePage() {
  const q = useQueuePage()
  const speed = useAggregateDownloadSpeed()
  const uploadSpeed = useAggregateUploadSpeed()
  const settings = useConfigStore((state) => state.settings)
  const services = useConfigStore((state) => state.services)
  const [confirmRemove, setConfirmRemove] = useState<DemoQueueItem | null>(null)
  const [globalBusy, setGlobalBusy] = useState<string | null>(null)
  const [altSpeedOn, setAltSpeedOn] = useState<boolean | null>(null)

  const qbitServices = useMemo(
    () => services.filter((s) => s.enabled && s.type === 'qbittorrent'),
    [services],
  )
  const sabServices = useMemo(
    () => services.filter((s) => s.enabled && s.type === 'sabnzbd'),
    [services],
  )
  const hasGlobalControls = qbitServices.length > 0 || sabServices.length > 0

  useEffect(() => {
    if (q.isDemo || qbitServices.length === 0) return
    let cancelled = false
    void getQbitSpeedMode(settings, qbitServices[0])
      .then((enabled) => {
        if (!cancelled) setAltSpeedOn(enabled)
      })
      .catch(() => {
        if (!cancelled) setAltSpeedOn(null)
      })
    return () => {
      cancelled = true
    }
  }, [q.isDemo, qbitServices, settings])

  const counts = useMemo<Partial<Record<QueueFilter, number>>>(() => {
    const map: Partial<Record<QueueFilter, number>> = { all: q.source.length, active: 0 }
    for (const item of q.source) {
      if (item.status !== 'seeding') map.active = (map.active ?? 0) + 1
      if (item.status === 'downloading') map.downloading = (map.downloading ?? 0) + 1
      else if (item.status === 'seeding') map.seeding = (map.seeding ?? 0) + 1
      else if (item.status === 'paused') map.paused = (map.paused ?? 0) + 1
      else if (item.status === 'queued') map.queued = (map.queued ?? 0) + 1
      else if (item.status === 'request') map.requests = (map.requests ?? 0) + 1
      else if (item.status === 'watching') map.watching = (map.watching ?? 0) + 1
    }
    return map
  }, [q.source])

  async function runGlobal(action: 'pause' | 'resume' | 'turtle') {
    setGlobalBusy(action)
    try {
      if (action === 'pause') {
        await Promise.all([
          ...qbitServices.map((s) => qbitPauseAll(settings, s)),
          ...sabServices.map((s) => sabPause(settings, s)),
        ])
        toast.success('Paused all download queues')
      } else if (action === 'resume') {
        await Promise.all([
          ...qbitServices.map((s) => qbitResumeAll(settings, s)),
          ...sabServices.map((s) => sabResume(settings, s)),
        ])
        toast.success('Resumed all download queues')
      } else {
        await Promise.all(qbitServices.map((s) => toggleQbitAltSpeed(settings, s)))
        const next = altSpeedOn === null ? true : !altSpeedOn
        setAltSpeedOn(next)
        toast.success(next ? 'Alt speed (Turtle) enabled' : 'Alt speed (Turtle) disabled')
      }
      q.live.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Action failed')
    } finally {
      setGlobalBusy(null)
    }
  }

  if (!q.hydrated) return <PageSkeleton variant="grid" rows={6} />

  const isArrRemove = Boolean(
    confirmRemove &&
      (confirmRemove.arrService ||
        confirmRemove.service === 'sonarr' ||
        confirmRemove.service === 'radarr' ||
        confirmRemove.service === 'lidarr'),
  )
  const isTorrentRemove = Boolean(
    confirmRemove && !isArrRemove && TORRENT_CLIENTS.has(confirmRemove.service),
  )

  return (
    <div className="page-pad space-y-5">
      <PageHeader
        title="Activity"
        description={`${counts.active ?? 0} active · ${counts.seeding ?? 0} seeding${
          q.live.updatedAt ? ` · ${new Date(q.live.updatedAt).toLocaleTimeString()}` : ''
        }`}
        actions={
          hasGlobalControls ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" loading={globalBusy === 'pause'} onClick={() => void runGlobal('pause')}>
                <Pause className="size-3.5" aria-hidden />
                Pause all
              </Button>
              <Button variant="secondary" size="sm" loading={globalBusy === 'resume'} onClick={() => void runGlobal('resume')}>
                <Play className="size-3.5" aria-hidden />
                Resume all
              </Button>
              {qbitServices.length > 0 ? (
                <Button
                  variant={altSpeedOn ? 'accent' : 'soft'}
                  size="sm"
                  loading={globalBusy === 'turtle'}
                  onClick={() => void runGlobal('turtle')}
                >
                  <Gauge className="size-3.5" aria-hidden />
                  {altSpeedOn ? 'Alt speed · ON' : 'Alt speed'}
                </Button>
              ) : null}
            </div>
          ) : undefined
        }
      />

      {!q.canShowQueue ? (
        <EmptyState
          icon={<Download className="size-5" aria-hidden />}
          title="Nothing in the queue"
          description="Add a download client, Seerr, or Tautulli in Settings to monitor live activity."
          actionLabel="Add service"
          actionTo="/settings?focus=services"
        />
      ) : (
        <>
          <QueueStatsGrid
            downloadSpeed={speed}
            uploadSpeed={uploadSpeed}
            activeCount={counts.active ?? 0}
            seedingCount={counts.seeding ?? 0}
            filter={q.filter}
            onSelectFilter={q.setFilter}
          />

          <QueueFilterBar filters={q.visibleFilters} value={q.filter} counts={counts} onChange={q.setFilter} />

          {q.source.length > 5 ? (
            <Input
              type="search"
              enterKeyHint="search"
              leadingIcon={<Search className="size-4" />}
              placeholder="Filter transfers by title, service, or indexer…"
              value={q.query}
              onChange={(event) => q.setQuery(event.target.value)}
              onClear={() => q.setQuery('')}
            />
          ) : null}

          {!q.isDemo && q.live.status === 'error' && q.filter !== 'requests' && q.filter !== 'watching' ? (
            <EmptyState title="Couldn’t load downloads" description={q.live.error} />
          ) : (
            <div className="space-y-3 pb-2">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {q.items.map((item) => (
                  <QueueItemCard
                    key={item.id}
                    item={item}
                    dense
                    onOpen={() => q.openItem(item)}
                    onPause={item.canPause ? () => void q.live.pauseOrResume(item, item.status === 'paused') : undefined}
                    onRemove={item.canRemove ? () => setConfirmRemove(item) : undefined}
                    onRetry={item.status === 'request' ? undefined : item.canRetry ? () => void q.live.retryItem(item) : undefined}
                    onApprove={item.status === 'request' && item.canRetry ? () => q.approveRequest(item) : undefined}
                    onDecline={item.status === 'request' && item.canRetry ? () => q.declineRequest(item) : undefined}
                  />
                ))}
                {q.items.length === 0 ? (
                  <EmptyState
                    className="col-span-full"
                    title={q.filter === 'active' ? 'No active downloads' : 'Queue is empty'}
                    description={
                      q.filter === 'active' && (counts.seeding ?? 0) > 0
                        ? `${counts.seeding} completed transfers are seeding in the Seeding tab.`
                        : 'Nothing matches this filter right now.'
                    }
                  />
                ) : null}
              </div>

              {q.hasMore ? (
                <div className="flex justify-center pt-1">
                  <Button variant="secondary" onClick={q.loadMore}>
                    Show more ({q.totalFiltered - q.items.length} remaining)
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </>
      )}

      <p className="pb-2 text-center text-xs text-[var(--color-muted-foreground)]">
        Need another download client?{' '}
        <Link to="/settings?focus=services" className="font-semibold text-[var(--color-primary)] hover:underline">
          Manage in Settings
        </Link>
      </p>

      <QueueItemSheet
        item={q.selected}
        onClose={() => q.setSelected(null)}
        onPause={q.selected?.canPause ? () => void q.live.pauseOrResume(q.selected!, q.selected!.status === 'paused') : undefined}
        onRetry={q.selected?.canRetry ? () => void q.live.retryItem(q.selected!) : undefined}
        onRemove={
          q.selected?.canRemove
            ? () => {
                const target = q.selected!
                q.setSelected(null)
                setConfirmRemove(target)
              }
            : undefined
        }
      />

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        title="Remove transfer"
        description={confirmRemove ? `Remove “${confirmRemove.title}” from ${confirmRemove.service}?` : ''}
        confirmLabel="Remove"
        tone="danger"
        optionLabel={
          isArrRemove
            ? 'Blocklist & search for a better release'
            : isTorrentRemove
              ? 'Also delete downloaded files from disk'
              : undefined
        }
        optionDescription={
          isArrRemove
            ? 'Prevents *arr from re-grabbing this release and triggers a replacement search.'
            : isTorrentRemove
              ? 'Permanently removes downloaded data from your torrent client.'
              : undefined
        }
        onClose={() => setConfirmRemove(null)}
        onConfirm={(optionChecked) => {
          if (!confirmRemove) return
          q.handleRemove(confirmRemove, {
            blocklist: isArrRemove && optionChecked,
            searchAgain: isArrRemove && optionChecked,
            deleteFiles: isTorrentRemove && optionChecked,
          })
        }}
      />
    </div>
  )
}
