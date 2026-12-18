import { cn } from '@/lib/cn'

interface DasharrMarkProps {
  className?: string
  title?: string
}

export function DasharrMark({ className, title = 'Dasharr' }: DasharrMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn('size-8 shrink-0', className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect
        width="32"
        height="32"
        rx="7"
        fill="var(--color-card-elevated)"
      />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="6.25"
        fill="none"
        stroke="var(--color-border-strong)"
        strokeWidth="1.5"
      />
      <path
        d="M7.5 11.5V8.5H10.5M21.5 8.5H24.5V11.5M24.5 20.5V23.5H21.5M10.5 23.5H7.5V20.5"
        fill="none"
        stroke="var(--color-foreground)"
        strokeOpacity="0.4"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      <path d="M12.75 11L21.5 16L12.75 21V11Z" fill="var(--color-primary)" />
      <rect x="10.25" y="11" width="1.75" height="10" rx="0.5" fill="var(--color-foreground)" />
    </svg>
  )
}

interface DasharrWordmarkProps {
  compact?: boolean
  className?: string
}

export function DasharrWordmark({ compact = false, className }: DasharrWordmarkProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <DasharrMark className={compact ? 'size-7' : 'size-8'} />
      <div className="min-w-0">
        <p
          className={cn(
            'font-display truncate leading-none tracking-tight text-[var(--color-foreground)]',
            compact ? 'text-[16px] font-bold' : 'text-[17px] font-bold',
          )}
        >
          Dasharr
        </p>
        {!compact ? (
          <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--color-muted-foreground)]">
            Media console
          </p>
        ) : null}
      </div>
    </div>
  )
}
