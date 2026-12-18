import { cn } from '@/lib/cn'

interface PageHeaderProps {
  title: string
  description?: string
  eyebrow?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-[var(--color-hairline)] pb-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0 flex-1 sm:min-w-[12rem]">
        {eyebrow ? (
          <p className="mb-1 text-xs font-medium text-[var(--color-primary)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display truncate text-2xl font-bold tracking-tight text-[var(--color-foreground)] lg:text-[2rem] lg:leading-tight">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-[65ch] text-sm text-[var(--color-muted-foreground)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}
