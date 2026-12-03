import type { ServiceConfig, ServiceType } from '@/types/config'

const DOWNLOAD_CLIENT_TYPES = new Set<ServiceType>([
  'qbittorrent',
  'transmission',
  'deluge',
  'sabnzbd',
  'nzbget',
])

export function servicePillDestination(service: Pick<ServiceConfig, 'id' | 'type'>): string {
  if (service.type === 'seerr') return '/requests'
  if (service.type === 'tautulli') return '/activity'
  if (service.type === 'radarr') return '/library?service=radarr'
  if (service.type === 'sonarr') return '/library?service=sonarr'
  if (DOWNLOAD_CLIENT_TYPES.has(service.type)) return '/queue'
  return `/service/${service.id}`
}

export function servicePillMetric(
  serviceType: ServiceType,
  fallback: string,
  counts: { pendingRequests: number; activeStreams: number },
): string {
  if (serviceType === 'seerr' && counts.pendingRequests > 0) {
    return `${counts.pendingRequests} pending`
  }
  if (serviceType === 'tautulli' && counts.activeStreams > 0) {
    return `${counts.activeStreams} live`
  }
  return fallback
}
