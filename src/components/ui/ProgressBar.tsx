import { cn } from '@/lib/cn'

interface ProgressBarProps {
  value: number
  color?: string
  className?: string
  /** Subtle horizontal sweep for active downloads */
  live?: boolean
  animated?: boolean
}

export function ProgressBar({
  value,
  color = 'var(--color-primary)',
  className,
  live = false,
  animated = false,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <div
      className={cn(
        'h-1 w-full overflow-hidden rounded-[2px] bg-[var(--color-track)]',
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-[2px]',
          live && 'progress-live',
          animated && 'transition-[width] duration-600 ease-[var(--ease-out-expo)]',
          !animated && !live && 'transition-[width] duration-250 ease-[var(--ease-out-expo)]',
        )}
        style={{
          width: `${clamped}%`,
          backgroundColor: color,
          color,
        }}
      />
    </div>
  )
}
