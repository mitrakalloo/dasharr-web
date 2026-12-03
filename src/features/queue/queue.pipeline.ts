import type { DemoQueueItem } from '@/data/demoDashboard'

const ARR_SERVICES = new Set(['sonarr', 'radarr', 'lidarr'])
const CLIENT_SERVICES = new Set(['qbittorrent', 'sabnzbd', 'transmission', 'nzbget', 'deluge'])

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

/**
 * Correlates download-client transfers (qBittorrent/SABnzbd/etc.) with Radarr/Sonarr/Lidarr
 * queue records by download hash or release name so each active transfer renders as one rich card.
 */
export function correlateQueuePipeline(items: DemoQueueItem[]): DemoQueueItem[] {
  const arrItems = items.filter((item) => ARR_SERVICES.has(item.service))
  const clientItems = items.filter((item) => CLIENT_SERVICES.has(item.service))
  const otherItems = items.filter(
    (item) => !ARR_SERVICES.has(item.service) && !CLIENT_SERVICES.has(item.service),
  )

  const arrByHash = new Map<string, DemoQueueItem>()
  const arrByName = new Map<string, DemoQueueItem>()
  for (const arr of arrItems) {
    if (arr.downloadHash) arrByHash.set(arr.downloadHash, arr)
    const releaseName = normalizeKey(arr.overview || arr.title)
    if (releaseName) arrByName.set(releaseName, arr)
  }

  const matchedArrIds = new Set<string>()
  const unified: DemoQueueItem[] = []

  for (const client of clientItems) {
    const match =
      (client.downloadHash && arrByHash.get(client.downloadHash)) ||
      arrByName.get(normalizeKey(client.title))

    if (!match) {
      unified.push(client)
      continue
    }

    matchedArrIds.add(match.id)
    unified.push({
      ...client,
      id: `${match.id}::${client.id}`,
      titleId: match.titleId ?? client.titleId,
      title: match.title || client.title,
      subtitle: match.subtitle || client.subtitle,
      quality: match.quality !== 'Download' ? match.quality : client.quality,
      poster: match.poster || client.poster,
      arrService: match.arrService,
      arrServiceId: match.arrServiceId,
      arrQueueId: match.arrQueueId,
      arrSearchId: match.arrSearchId,
      indexerName: match.indexerName ?? client.indexerName,
      indexers: match.indexers.length > 0 ? match.indexers : client.indexers,
      warningKind: match.warningKind ?? client.warningKind,
      warningMessage: match.warningMessage ?? client.warningMessage,
    })
  }

  for (const arr of arrItems) {
    if (!matchedArrIds.has(arr.id)) unified.push(arr)
  }

  return [...unified, ...otherItems]
}
