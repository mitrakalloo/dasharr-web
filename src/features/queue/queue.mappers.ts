import type { DemoQueueItem, DemoSeerrRequest } from '@/data/demoDashboard'
import { formatBytes } from '@/lib/format'
import { liveTitleId } from '@/lib/liveTitleId'
import type { ArrQueueItem } from '@/lib/services/sonarr'
import type { TautulliSession } from '@/lib/services/tautulli'

export {
  mapDelugeTorrent,
  mapNzbgetGroup,
  mapQbitTorrent,
  mapSabSlot,
  mapTransmissionTorrent,
} from '@/features/queue/queue.clientMappers'

function arrPoster(
  images: Array<{ coverType: string; remoteUrl?: string; url?: string }> | undefined,
  baseUrl?: string,
): string {
  const poster = images?.find((img) => img.coverType === 'poster')
  const url = poster?.remoteUrl ?? poster?.url
  if (!url) return ''
  if (url.startsWith('http')) return url
  if (!baseUrl) return ''
  return `${baseUrl.replace(/\/+$/, '')}${url.startsWith('/') ? url : `/${url}`}`
}

export function mapArrQueueItem(
  item: ArrQueueItem,
  kind: 'sonarr' | 'radarr' | 'lidarr',
  serviceId: string,
  baseUrl?: string,
): DemoQueueItem {
  const done = item.size > 0 ? ((item.size - item.sizeleft) / item.size) * 100 : 0
  const state = (item.trackedDownloadState ?? item.status).toLowerCase()
  const trackedStatus = (item.trackedDownloadStatus ?? '').toLowerCase()
  const titleId =
    kind === 'sonarr' && item.seriesId
      ? liveTitleId('sonarr', item.seriesId)
      : kind === 'radarr' && item.movieId
        ? liveTitleId('radarr', item.movieId)
        : kind === 'lidarr' && item.albumId
          ? liveTitleId('lidarr', item.albumId)
          : undefined

  const ep = item.episode
  const epCode =
    ep && typeof ep.seasonNumber === 'number' && typeof ep.episodeNumber === 'number'
      ? `S${String(ep.seasonNumber).padStart(2, '0')}E${String(ep.episodeNumber).padStart(2, '0')}`
      : undefined
  const displayTitle =
    (kind === 'sonarr' && item.series?.title) ||
    (kind === 'radarr' && item.movie?.title) ||
    item.title
  const subtitle =
    kind === 'sonarr' && epCode
      ? `${epCode}${ep?.title ? ` · ${ep.title}` : ''}`
      : kind === 'radarr' && item.movie?.year
        ? `${item.movie.year} · ${item.protocol ?? 'Movie'}`
        : item.protocol ?? kind
  const poster =
    kind === 'sonarr'
      ? arrPoster(item.series?.images, baseUrl)
      : kind === 'radarr'
        ? arrPoster(item.movie?.images, baseUrl)
        : ''

  const statusDetail =
    item.errorMessage ||
    item.statusMessages?.flatMap((entry) => entry.messages ?? (entry.title ? [entry.title] : []))[0]
  const hasImportIssue =
    trackedStatus === 'warning' ||
    trackedStatus === 'error' ||
    state.includes('importpending') ||
    state.includes('importblocked') ||
    state.includes('failed')

  return {
    id: `${kind}-queue-${item.id}`,
    titleId,
    title: displayTitle,
    subtitle,
    quality: item.quality?.quality?.name ?? item.protocol ?? 'Download',
    progress: Math.max(0, Math.min(100, Math.round(done))),
    eta: item.timeleft ?? '—',
    speed: '—',
    size: formatBytes(item.size),
    status: state.includes('paused')
      ? 'paused'
      : state.includes('downloading') || state.includes('import')
        ? 'downloading'
        : 'queued',
    service: kind,
    arrService: kind,
    arrServiceId: serviceId,
    arrQueueId: String(item.id),
    arrSearchId: kind === 'sonarr' ? item.episodeId : kind === 'radarr' ? item.movieId : undefined,
    clientName: item.downloadClient,
    indexerName: item.indexer,
    downloadHash: item.downloadId?.toLowerCase(),
    poster,
    overview: item.title,
    indexers: item.indexer
      ? [{ name: item.indexer, seeders: 0, size: formatBytes(item.size), score: 0 }]
      : [],
    warningKind: hasImportIssue ? (trackedStatus === 'error' ? 'error' : 'import') : undefined,
    warningMessage: hasImportIssue
      ? statusDetail || 'Needs manual import or intervention'
      : undefined,
    clientServiceId: serviceId,
    clientItemId: String(item.id),
    canPause: false,
    canRemove: true,
  }
}

export function mapSeerrRequestItem(request: DemoSeerrRequest): DemoQueueItem {
  return {
    id: `seerr-req-${request.id}`,
    titleId: request.titleId,
    title: request.title,
    subtitle: `${request.requestedBy} · ${request.status}`,
    quality: request.quality,
    progress: request.status === 'approved' ? 100 : 0,
    eta: request.requestedAt,
    speed: '—',
    size: '—',
    status: 'request',
    service: 'seerr',
    poster: request.poster,
    overview: request.overview,
    indexers: [],
    clientItemId: request.id,
    canPause: false,
    canRemove: false,
    canRetry: request.status === 'pending',
  }
}

export function mapTautulliSession(
  session: TautulliSession,
  serviceId: string,
  index: number,
): DemoQueueItem {
  const progress = Number(session.progress_percent) || 0
  const id = session.session_id ?? session.session_key ?? `session-${index}`
  return {
    id: `tautulli-${id}`,
    title: session.full_title ?? session.title ?? 'Playback',
    subtitle: `${session.friendly_name ?? session.user ?? 'User'} · ${session.player ?? session.product ?? 'Plex'}`,
    quality:
      session.stream_video_full_resolution ??
      session.quality_profile ??
      session.transcode_decision ??
      'Stream',
    progress: Math.max(0, Math.min(100, Math.round(progress))),
    eta: session.state ?? 'playing',
    speed: session.bandwidth ? `${session.bandwidth}` : '—',
    size: '—',
    status: 'watching',
    service: 'tautulli',
    poster: '',
    overview: session.full_title ?? session.title ?? '',
    indexers: [],
    clientServiceId: serviceId,
    clientItemId: session.session_id ?? session.session_key,
    canPause: false,
    canRemove: Boolean(session.session_id ?? session.session_key),
  }
}
