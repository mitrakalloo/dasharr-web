import type { AddOptionsBundle, NamedOption } from '@/features/search/addOptions.types'
import { serviceJson } from '@/lib/http/client'
import { getSeerrTv } from '@/lib/services/seerr'
import type { AppSettings, ServiceConfig } from '@/types/config'

interface SeerrServiceRow {
  id: number
  name: string
  is4k?: boolean
  isDefault?: boolean
  activeProfiles?: Array<{ id: number; name: string }>
  activeDirectory?: string
  activeDirectories?: string[]
}

export async function getSeerrRequestOptions(
  settings: AppSettings,
  service: ServiceConfig,
  mediaType: 'movie' | 'tv',
  tmdbId?: number,
): Promise<AddOptionsBundle> {
  const path = mediaType === 'tv' ? '/api/v1/service/sonarr' : '/api/v1/service/radarr'
  const [servers, tvDetails] = await Promise.all([
    serviceJson<SeerrServiceRow[]>(settings, service, path),
    mediaType === 'tv' && tmdbId
      ? getSeerrTv(settings, service, tmdbId).catch(() => null)
      : Promise.resolve(null),
  ])

  const availableSeasons =
    tvDetails?.seasons
      ?.map((season) => season.seasonNumber)
      .filter((num) => Number.isInteger(num) && num > 0)
      .sort((a, b) => a - b) ?? []

  const def = servers.find((row) => row.isDefault && !row.is4k) ?? servers.find((row) => row.isDefault) ?? servers[0]
  if (!def) {
    return {
      mode: 'request',
      mediaType,
      qualityProfiles: [] as NamedOption[],
      rootFolders: [] as NamedOption[],
      servers: [] as NamedOption[],
      has4kServer: false,
      availableSeasons,
    }
  }

  const detail = await serviceJson<SeerrServiceRow>(
    settings,
    service,
    `${path}/${def.id}`,
  ).catch(() => def)

  const profiles = (detail.activeProfiles ?? []).map((profile) => ({
    id: profile.id,
    name: profile.name,
  }))
  const folders = (
    detail.activeDirectories?.length
      ? detail.activeDirectories
      : detail.activeDirectory
        ? [detail.activeDirectory]
        : []
  ).map((pathValue, index) => ({
    id: index,
    name: pathValue,
    path: pathValue,
  }))

  return {
    mode: 'request',
    mediaType,
    qualityProfiles: profiles,
    rootFolders: folders,
    servers: servers.map((row) => ({ id: row.id, name: row.name, is4k: Boolean(row.is4k) })),
    defaultServerId: def.id,
    has4kServer: servers.some((row) => Boolean(row.is4k)),
    availableSeasons,
  }
}
