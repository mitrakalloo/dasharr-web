import type { MediaAvailability } from '@/components/media/MediaPosterCard'
import type { MediaSearchItem } from '@/hooks/useMediaSearch'
import { liveTitleId } from '@/lib/liveTitleId'
import type { LidarrAlbum } from '@/lib/services/lidarr'
import { lidarrCoverUrl } from '@/lib/services/lidarr'
import type { RadarrMovie } from '@/lib/services/radarr'
import { radarrPosterUrl } from '@/lib/services/radarr'
import type { ReadarrBook } from '@/lib/services/readarr'
import type { SeerrSearchResult } from '@/lib/services/seerr'
import type { SonarrSeries } from '@/lib/services/sonarr'
import { sonarrPosterUrl } from '@/lib/services/sonarr'

function tmdbPoster(path?: string): string {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `https://image.tmdb.org/t/p/w185${path}`
}

function seerrAvailability(status?: number): MediaAvailability {
  if (status === 5 || status === 4) return 'available'
  if (status === 3) return 'downloading'
  if (status === 2) return 'requested'
  return 'requestable'
}

export function mapSeerrResult(item: SeerrSearchResult): MediaSearchItem {
  const title = item.title ?? item.name ?? item.originalTitle ?? item.originalName ?? 'Untitled'
  const date = item.releaseDate ?? item.firstAirDate
  const externalId = Number(item.mediaInfo?.externalServiceId)
  const mediaType = item.mediaInfo?.mediaType ?? item.mediaType
  const titleId =
    Number.isFinite(externalId) && externalId > 0
      ? liveTitleId(mediaType === 'tv' ? 'sonarr' : 'radarr', externalId)
      : undefined
  const availability = seerrAvailability(item.mediaInfo?.status)
  return {
    id: `seerr-${item.mediaType}-${item.id}`,
    titleId,
    title,
    year: date ? Number(date.slice(0, 4)) || 0 : 0,
    type: item.mediaType === 'tv' ? 'series' : 'movie',
    rating: item.voteAverage ?? 0,
    poster: tmdbPoster(item.posterPath),
    overview: item.overview ?? '',
    source: 'seerr',
    tmdbId: item.id,
    availability,
    alreadyAdded: availability !== 'requestable',
  }
}

export function mapLibrarySeries(item: SonarrSeries, baseUrl: string): MediaSearchItem {
  const hasFiles = (item.statistics?.episodeFileCount ?? 0) > 0
  return {
    id: `lib-sonarr-${item.id}`,
    titleId: liveTitleId('sonarr', item.id),
    title: item.title,
    year: item.year ?? 0,
    type: 'series',
    rating: item.ratings?.value ?? 0,
    poster: sonarrPosterUrl(item, baseUrl) ?? '',
    overview: item.overview ?? '',
    source: 'sonarr',
    availability: hasFiles ? 'available' : 'monitored',
    alreadyAdded: true,
  }
}

export function mapLibraryMovie(item: RadarrMovie, baseUrl: string): MediaSearchItem {
  return {
    id: `lib-radarr-${item.id}`,
    titleId: liveTitleId('radarr', item.id),
    title: item.title,
    year: item.year ?? 0,
    type: 'movie',
    rating: item.ratings?.tmdb?.value ?? item.ratings?.value ?? 0,
    poster: radarrPosterUrl(item, baseUrl) ?? '',
    overview: item.overview ?? '',
    source: 'radarr',
    tmdbId: item.tmdbId,
    availability: item.hasFile ? 'available' : 'monitored',
    alreadyAdded: true,
  }
}

export function mapSonarrLookup(
  item: SonarrSeries & { tvdbId?: number },
  baseUrl: string,
): MediaSearchItem {
  const added = Boolean(item.id)
  const hasFiles = (item.statistics?.episodeFileCount ?? 0) > 0
  return {
    id: `lookup-sonarr-${item.tvdbId ?? item.title}`,
    titleId: item.id ? liveTitleId('sonarr', item.id) : undefined,
    title: item.title,
    year: item.year ?? 0,
    type: 'series',
    rating: item.ratings?.value ?? 0,
    poster: sonarrPosterUrl(item, baseUrl) ?? '',
    overview: item.overview ?? '',
    source: 'sonarr',
    availability: added ? (hasFiles ? 'available' : 'monitored') : 'requestable',
    alreadyAdded: added,
    raw: item,
  }
}

export function mapRadarrLookup(item: RadarrMovie, baseUrl: string): MediaSearchItem {
  const added = Boolean(item.id)
  return {
    id: `lookup-radarr-${item.tmdbId ?? item.title}`,
    titleId: item.id ? liveTitleId('radarr', item.id) : undefined,
    title: item.title,
    year: item.year ?? 0,
    type: 'movie',
    rating: item.ratings?.tmdb?.value ?? item.ratings?.value ?? 0,
    poster: radarrPosterUrl(item, baseUrl) ?? '',
    overview: item.overview ?? '',
    source: 'radarr',
    tmdbId: item.tmdbId,
    availability: added ? (item.hasFile ? 'available' : 'monitored') : 'requestable',
    alreadyAdded: added,
    raw: item,
  }
}

export function mapLidarrLookup(item: LidarrAlbum, baseUrl: string): MediaSearchItem {
  return {
    id: `lookup-lidarr-${item.id || item.title}`,
    titleId: item.id ? liveTitleId('lidarr', item.id) : undefined,
    title: item.title,
    year: item.releaseDate ? Number(item.releaseDate.slice(0, 4)) || 0 : 0,
    type: 'album',
    rating: 0,
    poster: lidarrCoverUrl(item, baseUrl) ?? '',
    overview: item.overview ?? item.artist?.artistName ?? '',
    source: 'lidarr',
    alreadyAdded: Boolean(item.id),
    raw: item,
  }
}

export function mapReadarrLookup(item: ReadarrBook): MediaSearchItem {
  return {
    id: `lookup-readarr-${item.id || item.title}`,
    title: item.title,
    year: item.releaseDate ? Number(item.releaseDate.slice(0, 4)) || 0 : 0,
    type: 'book',
    rating: 0,
    poster: '',
    overview: item.overview ?? item.author?.authorName ?? '',
    source: 'readarr',
    alreadyAdded: Boolean(item.id),
    raw: item,
  }
}

export function mapWhisparrLookup(item: RadarrMovie, baseUrl: string): MediaSearchItem {
  return {
    ...mapRadarrLookup(item, baseUrl),
    id: `lookup-whisparr-${item.tmdbId ?? item.title}`,
    source: 'whisparr',
  }
}
