import type { ServiceType } from '@/types/config'

/** Semantic studio color language across the *arr media stack. */
export const SERVICE_ACCENT: Record<string, string> = {
  sonarr: '#5AAFE6',
  radarr: '#E5A93B',
  qbittorrent: '#3EC98F',
  seerr: '#9C8DFF',
  lidarr: '#C084FC',
  prowlarr: '#9E9B94',
  sabnzbd: '#E89547',
  tautulli: '#2CC4B5',
  transmission: '#3EC98F',
  nzbget: '#3EC98F',
  deluge: '#3EC98F',
  readarr: '#E580C5',
  whisparr: '#F05D5E',
  bazarr: '#5AAFE6',
  unraid: '#EA7944',
}

export function serviceAccent(type: ServiceType | string): string {
  return SERVICE_ACCENT[type] ?? '#9E9B94'
}

export function withAlpha(hex: string, alphaHex: string): string {
  if (!hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return hex
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex
  return `${full}${alphaHex}`
}
