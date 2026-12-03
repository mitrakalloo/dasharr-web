import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'

import {
  mapArrQueueItem,
  mapDelugeTorrent,
  mapNzbgetGroup,
  mapQbitTorrent,
  mapSabSlot,
  mapTransmissionTorrent,
} from '@/features/queue/queue.mappers'
import { correlateQueuePipeline } from '@/features/queue/queue.pipeline'
import type { DemoQueueItem } from '@/data/demoDashboard'
import { usePolling } from '@/hooks/usePolling'
import {
  delugePause,
  delugeRemove,
  delugeResume,
  getDelugeTorrents,
} from '@/lib/services/deluge'
import {
  getNzbgetGroups,
  nzbgetDelete,
  nzbgetPause,
  nzbgetResume,
} from '@/lib/services/nzbget'
import {
  getQbitTorrents,
  qbitDelete,
  qbitForceRetry,
  qbitPause,
  qbitResume,
} from '@/lib/services/qbittorrent'
import {
  deleteLidarrQueueItem,
  getLidarrQueue,
} from '@/lib/services/lidarr'
import {
  commandRadarrMoviesSearch,
  deleteRadarrQueueItem,
  getRadarrQueue,
} from '@/lib/services/radarr'
import { getSabQueue, sabDelete, sabForceRetry, sabPause, sabResume } from '@/lib/services/sabnzbd'
import {
  commandSonarrEpisodeSearch,
  deleteSonarrQueueItem,
  getSonarrQueue,
} from '@/lib/services/sonarr'
import {
  getTransmissionTorrents,
  transmissionPause,
  transmissionRemove,
  transmissionResume,
} from '@/lib/services/transmission'
import { useConfigStore } from '@/stores/configStore'
import type { ServiceConfig } from '@/types/config'

export interface QueueRemoveOptions {
  blocklist?: boolean
  deleteFiles?: boolean
  searchAgain?: boolean
}

const DOWNLOAD_TYPES = new Set([
  'qbittorrent',
  'sabnzbd',
  'sonarr',
  'radarr',
  'lidarr',
  'transmission',
  'nzbget',
  'deluge',
])

async function fetchQueue(
  settings: ReturnType<typeof useConfigStore.getState>['settings'],
  services: ServiceConfig[],
): Promise<DemoQueueItem[]> {
  const settled = await Promise.allSettled(
    services.map(async (service) => {
      if (service.type === 'qbittorrent') {
        const torrents = await getQbitTorrents(settings, service)
        return torrents.map((torrent) => mapQbitTorrent(torrent, service.id))
      }
      if (service.type === 'sabnzbd') {
        const queue = await getSabQueue(settings, service)
        return (queue?.slots ?? []).map((slot) => mapSabSlot(slot, service.id, queue))
      }
      if (service.type === 'transmission') {
        const torrents = await getTransmissionTorrents(settings, service)
        return torrents.map((torrent) => mapTransmissionTorrent(torrent, service.id))
      }
      if (service.type === 'nzbget') {
        const groups = await getNzbgetGroups(settings, service)
        return groups.map((group) => mapNzbgetGroup(group, service.id))
      }
      if (service.type === 'deluge') {
        const torrents = await getDelugeTorrents(settings, service)
        return torrents.map((torrent) => mapDelugeTorrent(torrent, service.id))
      }
      if (service.type === 'sonarr') {
        const items = await getSonarrQueue(settings, service)
        return items.map((item) => mapArrQueueItem(item, 'sonarr', service.id, service.baseUrl))
      }
      if (service.type === 'radarr') {
        const items = await getRadarrQueue(settings, service)
        return items.map((item) => mapArrQueueItem(item, 'radarr', service.id, service.baseUrl))
      }
      if (service.type === 'lidarr') {
        const items = await getLidarrQueue(settings, service)
        return items.map((item) => mapArrQueueItem(item, 'lidarr', service.id, service.baseUrl))
      }
      return [] as DemoQueueItem[]
    }),
  )

  const raw = settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
  return correlateQueuePipeline(raw)
}

export function useDownloadQueue(enabled: boolean) {
  const settings = useConfigStore((state) => state.settings)
  const services = useConfigStore((state) => state.services)
  const [optimisticStatus, setOptimisticStatus] = useState<Record<string, DemoQueueItem['status']>>({})
  const [hiddenIds, setHiddenIds] = useState<Record<string, true>>({})

  const sources = useMemo(
    () => services.filter((service) => service.enabled && DOWNLOAD_TYPES.has(service.type)),
    [services],
  )

  const key = `${sources.map((service) => service.id).join(',')}:${settings.connectionMode}`
  const state = usePolling(
    key,
    () => fetchQueue(settings, sources),
    5000,
    enabled && sources.length > 0,
  )

  const pauseOrResume = useCallback(
    async (item: DemoQueueItem, resume: boolean) => {
      if (!item.clientServiceId || !item.clientItemId || !item.canPause) {
        toast.message('Pause isn’t available for this download source')
        return
      }
      const service = services.find((entry) => entry.id === item.clientServiceId)
      if (!service) return

      const nextStatus: DemoQueueItem['status'] = resume ? 'downloading' : 'paused'
      setOptimisticStatus((prev) => ({ ...prev, [item.id]: nextStatus }))
      try {
        if (service.type === 'qbittorrent') {
          if (resume) await qbitResume(settings, service, item.clientItemId)
          else await qbitPause(settings, service, item.clientItemId)
        } else if (service.type === 'sabnzbd') {
          if (resume) await sabResume(settings, service, item.clientItemId)
          else await sabPause(settings, service, item.clientItemId)
        } else if (service.type === 'transmission') {
          const id = Number(item.clientItemId)
          if (resume) await transmissionResume(settings, service, [id])
          else await transmissionPause(settings, service, [id])
        } else if (service.type === 'nzbget') {
          const id = Number(item.clientItemId)
          if (resume) await nzbgetResume(settings, service, id)
          else await nzbgetPause(settings, service, id)
        } else if (service.type === 'deluge') {
          if (resume) await delugeResume(settings, service, [item.clientItemId])
          else await delugePause(settings, service, [item.clientItemId])
        } else {
          toast.message('Pause isn’t available for this download source')
          return
        }
        toast.success(resume ? 'Resumed transfer' : 'Paused transfer')
        state.refresh()
      } catch (error) {
        setOptimisticStatus((prev) => {
          const copy = { ...prev }
          delete copy[item.id]
          return copy
        })
        toast.error(error instanceof Error ? error.message : 'Action failed')
      }
    },
    [services, settings, state],
  )

  const retryItem = useCallback(
    async (item: DemoQueueItem) => {
      if (!item.clientServiceId || !item.clientItemId || !item.canRetry) {
        toast.message('Force retry isn’t available for this download source')
        return
      }
      const service = services.find((entry) => entry.id === item.clientServiceId)
      if (!service) return
      try {
        if (service.type === 'qbittorrent') {
          await qbitForceRetry(settings, service, item.clientItemId)
        } else if (service.type === 'sabnzbd') {
          await sabForceRetry(settings, service, item.clientItemId)
        } else {
          toast.message('Force retry isn’t available for this download source')
          return
        }
        toast.success('Force recheck & reannounce sent')
        state.refresh()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Retry failed')
      }
    },
    [services, settings, state],
  )

  const removeItem = useCallback(
    async (item: DemoQueueItem, rawOptions: boolean | QueueRemoveOptions = false) => {
      const opts: QueueRemoveOptions =
        typeof rawOptions === 'boolean' ? { blocklist: rawOptions } : rawOptions
      const blocklist = Boolean(opts.blocklist)
      const deleteFiles = Boolean(opts.deleteFiles)
      const searchAgain = opts.searchAgain ?? blocklist
      const useArr = Boolean(blocklist && item.arrServiceId && item.arrQueueId)
      const serviceId = useArr ? item.arrServiceId : item.clientServiceId
      const targetId = useArr ? item.arrQueueId : item.clientItemId
      if (!serviceId || !targetId || !item.canRemove) {
        toast.message('Remove isn’t available for this download source')
        return
      }
      const service = services.find((entry) => entry.id === serviceId)
      if (!service) return

      setHiddenIds((prev) => ({ ...prev, [item.id]: true }))
      try {
        let searched = false
        if (service.type === 'qbittorrent') {
          await qbitDelete(settings, service, targetId, deleteFiles)
        } else if (service.type === 'sabnzbd') {
          await sabDelete(settings, service, targetId)
        } else if (service.type === 'transmission') {
          await transmissionRemove(settings, service, [Number(targetId)], deleteFiles)
        } else if (service.type === 'nzbget') {
          await nzbgetDelete(settings, service, Number(targetId))
        } else if (service.type === 'deluge') {
          await delugeRemove(settings, service, [targetId], deleteFiles)
        } else if (service.type === 'sonarr') {
          await deleteSonarrQueueItem(settings, service, Number(targetId), true, blocklist)
          if (blocklist && searchAgain && item.arrSearchId) {
            await commandSonarrEpisodeSearch(settings, service, [item.arrSearchId]).catch(() => undefined)
            searched = true
          }
        } else if (service.type === 'radarr') {
          await deleteRadarrQueueItem(settings, service, Number(targetId), true, blocklist)
          if (blocklist && searchAgain && item.arrSearchId) {
            await commandRadarrMoviesSearch(settings, service, [item.arrSearchId]).catch(() => undefined)
            searched = true
          }
        } else if (service.type === 'lidarr') {
          await deleteLidarrQueueItem(settings, service, Number(targetId), true, blocklist)
        } else {
          toast.message('Remove isn’t available for this download source')
          return
        }
        toast.success(
          searched
            ? 'Blocklisted & searching for a better release'
            : blocklist
              ? 'Removed & blocklisted release'
              : deleteFiles
                ? 'Removed transfer & deleted files'
                : 'Removed from queue',
        )
        state.refresh()
      } catch (error) {
        setHiddenIds((prev) => {
          const copy = { ...prev }
          delete copy[item.id]
          return copy
        })
        toast.error(error instanceof Error ? error.message : 'Remove failed')
      }
    },
    [services, settings, state],
  )

  const items = useMemo(() => {
    if (state.status !== 'success') return []
    return state.data
      .filter((item) => !hiddenIds[item.id])
      .map((item) =>
        optimisticStatus[item.id] ? { ...item, status: optimisticStatus[item.id] } : item,
      )
  }, [hiddenIds, optimisticStatus, state])

  return {
    ...state,
    items,
    activeCount: items.filter((item) => item.status === 'downloading').length,
    pauseOrResume,
    retryItem,
    removeItem,
    hasSources: sources.length > 0,
    updatedAt: state.status === 'success' ? state.updatedAt : undefined,
  }
}
