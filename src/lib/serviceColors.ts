import type { ServiceType } from '@/types/config'

/** Semantic color language across the *arr media orchestration stack. */
export const SERVICE_ACCENT: Record<string, string> = {
  sonarr: '#38BDF8',
  radarr: '#F59E0B',
  qbittorrent: '#10B981',
  seerr: '#A855F7',
  lidarr: '#A78BFA',
  prowlarr: '#94A3B8',
  sabnzbd: '#F59E0B',
  tautulli: '#2DD4BF',
  transmission: '#10B981',
  nzbget: '#10B981',
  deluge: '#10B981',
  readarr: '#E879F9',
  whisparr: '#EF4444',
  bazarr: '#38BDF8',
  unraid: '#F97316',
}

export function serviceAccent(type: ServiceType | string): string {
  return SERVICE_ACCENT[type] ?? '#A8B4C6'
}

export function withAlpha(hex: string, alphaHex: string): string {
  if (!hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return hex
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex
  return `${full}${alphaHex}`
}
