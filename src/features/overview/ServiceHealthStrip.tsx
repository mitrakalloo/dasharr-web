import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, HardDrive, Tv } from 'lucide-react'

import { ServiceStatusPill } from '@/components/media/ServiceStatusPill'
import { DEMO_SERVICES, DEMO_STORAGE } from '@/data/demoDashboard'
import {
  servicePillDestination,
  servicePillMetric,
} from '@/features/overview/serviceHealthStrip.helpers'
import {
  useAggregateDownloadSpeed,
  useAggregateUploadSpeed,
} from '@/hooks/useAggregateDownloadSpeed'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useDiskSpace } from '@/hooks/useDiskSpace'
import { useSeerrRequests } from '@/hooks/useSeerrRequests'
import { useStackHealth } from '@/hooks/useStackHealth'
import { useTautulliSessions } from '@/hooks/useTautulliSessions'

export function ServiceHealthStrip() {
  const navigate = useNavigate()
  const { isDemo, hydrated, has } = useConfiguredStack()
  const { services, health } = useStackHealth()
  const downSpeed = useAggregateDownloadSpeed()
  const upSpeed = useAggregateUploadSpeed()
  const disk = useDiskSpace(!isDemo)
  const seerr = useSeerrRequests(!isDemo && has('seerr'))
  const tautulli = useTautulliSessions(!isDemo && has('tautulli'))

  const pendingRequests =
    seerr.status === 'success'
      ? seerr.data.filter((item) => item.status === 'pending').length
      : 0
  const activeStreams = tautulli.items.length

  const freeSpaceLabel = useMemo(() => {
    const volumes = isDemo ? DEMO_STORAGE : disk.status === 'success' ? disk.data : []
    if (volumes.length === 0) return null
    const freeTb = volumes.reduce((sum, vol) => sum + Math.max(0, vol.totalTb - vol.usedTb), 0)
    return `${freeTb.toFixed(1)} TB free`
  }, [disk, isDemo])

  if (!hydrated) {
    return (
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-11 w-36 shrink-0 rounded-full" />
        ))}
      </div>
    )
  }

  const transferMetric =
    downSpeed > 0
      ? `↓ ${downSpeed.toFixed(1)} MB/s`
      : upSpeed > 0
        ? `↑ ${upSpeed.toFixed(1)} MB/s`
        : 'Idle'

  return (
    <div
      aria-label="Service health and global stats"
      className="no-scrollbar -mx-4 flex snap-x snap-proximity scroll-px-4 items-center gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0"
    >
      <ServiceStatusPill
        name="Transfers"
        accent="#10B981"
        status="metric"
        metric={transferMetric}
        icon={<ArrowDown className="size-4" />}
        onClick={() => navigate('/queue')}
      />

      {!isDemo && has('tautulli') ? (
        <ServiceStatusPill
          name="Streams"
          accent="#38BDF8"
          status="metric"
          metric={activeStreams > 0 ? `${activeStreams} live` : 'Idle'}
          icon={<Tv className="size-4" />}
          onClick={() => navigate('/activity')}
        />
      ) : null}

      {freeSpaceLabel ? (
        <ServiceStatusPill
          name="Storage"
          accent="#38BDF8"
          status="metric"
          metric={freeSpaceLabel}
          icon={<HardDrive className="size-4" />}
          onClick={() => navigate('/storage')}
        />
      ) : null}

      {isDemo
        ? DEMO_SERVICES.map((svc) => (
            <ServiceStatusPill
              key={svc.id}
              name={svc.name}
              serviceType={svc.type}
              status={svc.online ? 'online' : 'offline'}
              metric={svc.speedLabel ? `↓ ${svc.speedLabel}` : svc.detail}
              latencyMs={svc.online ? 18 : undefined}
              onClick={() => navigate(svc.type === 'seerr' ? '/requests' : '/settings?focus=services')}
            />
          ))
        : services.map((service) => {
            const state = health[service.id]
            const status =
              !state || state.status === 'idle' || state.status === 'loading'
                ? 'loading'
                : state.status === 'success'
                  ? 'online'
                  : 'offline'
            const baseMetric =
              state?.status === 'success'
                ? state.label
                : state?.status === 'error'
                  ? 'Offline'
                  : 'Checking…'

            return (
              <ServiceStatusPill
                key={service.id}
                name={service.name || service.type}
                serviceType={service.type}
                status={status}
                metric={
                  status === 'online'
                    ? servicePillMetric(service.type, baseMetric, {
                        pendingRequests,
                        activeStreams,
                      })
                    : baseMetric
                }
                latencyMs={state?.status === 'success' ? state.latencyMs : undefined}
                onClick={() => navigate(servicePillDestination(service))}
              />
            )
          })}
    </div>
  )
}
