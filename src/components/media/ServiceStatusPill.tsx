import { cn } from '@/lib/cn'
import { serviceAccent } from '@/lib/serviceColors'
import type { ServiceType } from '@/types/config'

export interface ServiceStatusPillProps {
  name: string
  serviceType?: ServiceType | string
  accent?: string
  status: 'online' | 'offline' | 'loading' | 'metric'
  metric?: string
  latencyMs?: number
  badge?: string
  selected?: boolean
  icon?: React.ReactNode
  onClick?: () => void
  className?: string
}

export function ServiceStatusPill({
  name,
  serviceType,
  accent,
  status,
  metric,
  latencyMs,
  badge,
  selected = false,
  icon,
  onClick,
  className,
}: ServiceStatusPillProps) {
  const color = accent ?? (serviceType ? serviceAccent(serviceType) : 'var(--color-primary)')
  const interactive = Boolean(onClick)
  const Tag = interactive ? 'button' : 'div'
  const barColor =
    status === 'offline'
      ? 'var(--color-destructive)'
      : status === 'loading'
        ? 'var(--color-muted-foreground)'
        : color

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'panel relative inline-flex min-h-[var(--tap)] shrink-0 snap-start items-center gap-2.5 overflow-hidden rounded-[var(--radius-md)] pl-3.5 pr-3 py-1.5 text-left transition-colors duration-[var(--duration-fast)]',
        interactive &&
          'cursor-pointer hover:border-[var(--color-border-strong)] hover:bg-[var(--color-card-elevated)]',
        selected && 'border-[var(--color-primary)]/50 bg-[var(--color-primary-muted)]',
        status === 'offline' && 'border-[var(--color-destructive)]/40',
        className,
      )}
    >
      <span
        className="absolute bottom-0 left-0 top-0 w-[3px]"
        style={{ backgroundColor: barColor }}
        aria-hidden="true"
      />

      {icon ? (
        <span className="shrink-0" style={{ color }} aria-hidden="true">
          {icon}
        </span>
      ) : null}

      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold tracking-tight text-[var(--color-foreground)]">
          {name}
        </span>
        {metric ? (
          <span
            className="tabular block truncate text-[11px] leading-tight"
            style={
              status === 'offline'
                ? { color: 'var(--color-destructive)' }
                : { color: 'var(--color-muted-foreground)' }
            }
          >
            {metric}
          </span>
        ) : null}
      </span>

      {badge || typeof latencyMs === 'number' ? (
        <span className="tabular rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-muted-foreground)]">
          {badge ?? `${latencyMs}ms`}
        </span>
      ) : null}
    </Tag>
  )
}
