import { cn } from '@/lib/cn'
import { withAlpha } from '@/lib/serviceColors'

interface BadgeProps {
  children: React.ReactNode
  color?: string
  className?: string
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  dot?: boolean
}

const toneStyles = {
  neutral:
    'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-muted-foreground)]',
  primary:
    'border-[var(--color-primary)]/28 bg-[var(--color-primary-muted)] text-[var(--color-primary)]',
  success:
    'border-[var(--color-success)]/28 bg-[var(--color-success-muted)] text-[var(--color-success)]',
  warning:
    'border-[var(--color-warning)]/28 bg-[var(--color-warning-muted)] text-[var(--color-warning)]',
  danger:
    'border-[var(--color-destructive)]/28 bg-[var(--color-destructive-muted)] text-[var(--color-destructive)]',
  info: 'border-[var(--color-info)]/28 bg-[var(--color-info-muted)] text-[var(--color-info)]',
}

export function Badge({
  children,
  color,
  className,
  tone = 'neutral',
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] border px-2 py-0.5 text-[11px] font-medium capitalize leading-tight',
        !color && toneStyles[tone],
        className,
      )}
      style={
        color
          ? {
              color,
              borderColor: withAlpha(color, '3a'),
              backgroundColor: withAlpha(color, '14'),
            }
          : undefined
      }
    >
      {dot ? (
        <span
          className="size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: color ?? 'currentColor' }}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  )
}
