import { DASHBOARD_WIDGET_META } from '@/lib/dashboard/dashboard.meta'
import type {
  DashboardWidgetConfig,
  DashboardWidgetId,
  HomeDashboard,
} from '@/lib/dashboard/dashboard.types'

/** Bump when built-in desks should reapply for existing installs. */
export const DASHBOARD_LAYOUT_VERSION = 4

const ALL_IDS = DASHBOARD_WIDGET_META.map((item) => item.id)

function widgetsFrom(enabled: DashboardWidgetId[]): DashboardWidgetConfig[] {
  const enabledSet = new Set(enabled)
  const ordered = [...enabled, ...ALL_IDS.filter((id) => !enabledSet.has(id))]
  return ordered.map((id) => ({ id, enabled: enabledSet.has(id) }))
}

export function createDashboardId(): string {
  return `dash-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** Tonight · Discover · Ops — focused content-first desks without duplicated status chrome. */
export function defaultDashboards(): HomeDashboard[] {
  return [
    {
      id: 'tonight',
      name: 'Tonight',
      tagline: 'Streams, transfers, requests, calendar, and Unraid at a glance.',
      widgets: widgetsFrom([
        'checklist',
        'quickSearch',
        'watching',
        'downloads',
        'requests',
        'upcoming',
        'unraidSnapshot',
      ]),
    },
    {
      id: 'discover',
      name: 'Discover',
      tagline: 'Browse popular and upcoming titles, then request what you want.',
      widgets: widgetsFrom([
        'quickSearch',
        'discoverShelves',
        'householdRecs',
        'upcoming',
        'recentDownloads',
        'requests',
      ]),
    },
    {
      id: 'ops',
      name: 'Ops',
      tagline: 'Queue health, transfers, and the stack at a glance.',
      widgets: widgetsFrom([
        'servicesOverview',
        'transferSpeeds',
        'storage',
        'downloads',
        'torrentQueue',
        'recentDownloads',
        'watching',
        'tautulliStats',
        'unraidSnapshot',
      ]),
    },
  ]
}
