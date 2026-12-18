import { Sparkline } from '@/components/ui/Sparkline'
import { SpeedValue } from '@/components/ui/SpeedValue'
import { Tooltip } from '@/components/ui/Tooltip'
import { useLiveSpeed } from '@/hooks/useLiveSpeed'
import { useSparkSeries } from '@/hooks/useSparkSeries'
import type { DemoServiceStatus } from '@/data/demoDashboard'
import { parseSpeedMBps } from '@/lib/parseSpeed'
import { serviceAccent } from '@/lib/serviceColors'
import { cn } from '@/lib/cn'

interface ServiceStatusCardProps {
  service: DemoServiceStatus
  selected: boolean
  index: number
  onSelect?: (id: string) => void
}

export function ServiceStatusCard({
  service,
  selected,
  onSelect,
}: ServiceStatusCardProps) {
  const accent = serviceAccent(service.type)
  const base = parseSpeedMBps(service.speedLabel)
  const speed = useLiveSpeed(base, service.online && base !== null)
  const sparkValue =
    speed ?? (service.online ? Math.max(1, service.queueCount) * 2.4 : 0)
  const spark = useSparkSeries(sparkValue)

  return (
    <Tooltip
      label={`${service.name} — ${service.detail}`}
      className="block w-full min-w-[164px] shrink-0 snap-start sm:shrink lg:min-w-0"
    >
      <button
        type="button"
        onClick={() => onSelect?.(service.id)}
        className={cn(
          'magnetic panel group relative w-full shrink-0 cursor-pointer overflow-hidden rounded-[var(--radius-xl)] p-3.5 text-left',
          selected && 'border-[var(--color-primary)]/50 bg-[var(--color-card-elevated)]',
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: service.online ? accent : 'var(--color-destructive)' }}
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold tracking-tight" style={{ color: accent }}>
            {service.name}
          </span>
          <span
            className={cn(
              'size-2 shrink-0 rounded-full',
              service.online
                ? 'bg-[var(--color-success)]'
                : 'bg-[var(--color-destructive)] beacon-pulse',
            )}
            aria-hidden="true"
          />
        </div>
        <div className="relative mt-3 flex items-end justify-between gap-2">
          <p className="font-display text-lg font-bold tracking-tight text-[var(--color-foreground)]">
            {speed !== null ? (
              <SpeedValue value={speed} />
            ) : service.queueCount > 0 ? (
              <span className="tabular text-base">
                {service.type === 'seerr'
                  ? `${service.queueCount} pending`
                  : `${service.queueCount} active`}
              </span>
            ) : (
              <span className="text-base">{service.online ? 'Online' : 'Offline'}</span>
            )}
          </p>
          {service.online ? <Sparkline values={spark} color={accent} /> : null}
        </div>
        <p className="relative mt-1.5 truncate text-xs text-[var(--color-muted-foreground)]">
          {service.online ? service.detail : service.detail || 'Unreachable'}
          {service.online && service.queueCount > 0 ? ` · ${service.queueCount} queued` : ''}
        </p>
      </button>
    </Tooltip>
  )
}
