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

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'panel inline-flex min-h-[var(--tap)] shrink-0 snap-start items-center gap-2.5 rounded-full px-3.5 py-2 text-left transition-[transform,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]',
        interactive && 'cursor-pointer hover:border-[var(--color-border-strong)] hover:bg-[var(--color-card-elevated)] active:scale-[0.97]',
        selected && 'border-[var(--color-primary)]/45 bg-[var(--color-primary-muted)]',
        status === 'offline' && 'border-[var(--color-destructive)]/35',
        className,
      )}
    >
      {icon ? (
        <span className="shrink-0" style={{ color }} aria-hidden>
          {icon}
        </span>
      ) : (
        <span
          className={cn(
            'size-2 shrink-0 rounded-full',
            status === 'online' && 'beacon-pulse',
            status === 'loading' && 'animate-pulse bg-[var(--color-muted-foreground)]/50',
            status === 'offline' && 'bg-[var(--color-destructive)]',
          )}
          style={status === 'online' || status === 'metric' ? { backgroundColor: color } : undefined}
          aria-hidden
        />
      )}

      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold tracking-tight text-[var(--color-foreground)]">
          {name}
        </span>
        {metric ? (
          <span
            className="tabular block truncate text-[11px] leading-tight"
            style={status === 'offline' ? { color: 'var(--color-destructive)' } : { color: 'var(--color-muted-foreground)' }}
          >
            {metric}
          </span>
        ) : null}
      </span>

      {badge || typeof latencyMs === 'number' ? (
        <span className="tabular rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-muted-foreground)]">
          {badge ?? `${latencyMs}ms`}
        </span>
      ) : null}
    </Tag>
  )
}
