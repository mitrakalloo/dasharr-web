import {
  Activity,
  CalendarDays,
  Captions,
  Clapperboard,
  Compass,
  FileInput,
  HardDrive,
  History,
  Inbox,
  LayoutDashboard,
  Library,
  Radar,
  Settings,
  type LucideIcon,
} from 'lucide-react'

import type { ServiceType } from '@/types/config'

export interface MoreDestinationLink {
  to: string
  label: string
  hint: string
  icon: LucideIcon
  need: ServiceType | null
}

export const MORE_DESTINATION_LINKS: MoreDestinationLink[] = [
  {
    to: '/requests',
    label: 'Requests',
    hint: 'Seerr user approvals and issues',
    icon: Inbox,
    need: 'seerr',
  },
  {
    to: '/activity',
    label: 'Streams & user stats',
    hint: 'Tautulli live streams, user history & 30-day stats',
    icon: Activity,
    need: 'tautulli',
  },
  {
    to: '/library',
    label: 'Library',
    hint: 'Review Radarr & Sonarr — manual grab or auto-search',
    icon: Library,
    need: null,
  },
  {
    to: '/calendar',
    label: 'Schedule',
    hint: 'Upcoming episodes & movies',
    icon: CalendarDays,
    need: null,
  },
  {
    to: '/wanted',
    label: 'Wanted',
    hint: 'Missing & cutoff unmet media',
    icon: Clapperboard,
    need: null,
  },
  {
    to: '/storage',
    label: 'Storage & cleanup',
    hint: 'Mounted volumes & largest media',
    icon: HardDrive,
    need: null,
  },
  {
    to: '/history',
    label: 'History',
    hint: 'Radarr & Sonarr grabs and imports',
    icon: History,
    need: null,
  },
  {
    to: '/manual-import',
    label: 'Manual import',
    hint: 'Import completed downloads',
    icon: FileInput,
    need: null,
  },
  {
    to: '/discover',
    label: 'Discover',
    hint: 'Browse trending and popular on Seerr',
    icon: Compass,
    need: 'seerr',
  },
  {
    to: '/indexers',
    label: 'Indexers',
    hint: 'Prowlarr browse and grab releases',
    icon: Radar,
    need: 'prowlarr',
  },
  {
    to: '/subtitles',
    label: 'Subtitles',
    hint: 'Bazarr wanted subtitles & search',
    icon: Captions,
    need: 'bazarr',
  },
  {
    to: '/edit-home',
    label: 'Edit desks',
    hint: 'Dashboards, drag-and-drop widgets, presets',
    icon: LayoutDashboard,
    need: null,
  },
  {
    to: '/settings',
    label: 'Settings',
    hint: 'Services, connection test, theme & account',
    icon: Settings,
    need: null,
  },
]
