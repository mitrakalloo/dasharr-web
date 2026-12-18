import { Link } from 'react-router-dom'
import { AlertTriangle, Plus, Search, Settings } from 'lucide-react'

import { DasharrWordmark } from '@/components/brand/DasharrMark'
import { BandwidthPopover } from '@/components/layout/BandwidthPopover'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { useScrollY } from '@/hooks/useScrollY'
import { cn } from '@/lib/cn'

interface TopBarProps {
  title: string
  subtitle: string
  healthLabel: string
  healthTone: 'ok' | 'warning'
  warningsCount?: number
  downloadSpeed?: number
  onHealthClick: () => void
  onAddMedia: () => void
  onCommand: () => void
  scrollTarget?: HTMLElement | null
}

export function TopBar({
  title,
  subtitle,
  healthLabel,
  healthTone,
  warningsCount = 0,
  downloadSpeed = 0,
  onHealthClick,
  onAddMedia,
  onCommand,
  scrollTarget = null,
}: TopBarProps) {
  const scrolled = useScrollY(16, scrollTarget) > 0
  const hasAlerts = healthTone === 'warning' || warningsCount > 0

  return (
    <header
      className={cn(
        'z-30 shrink-0 border-b border-[var(--color-hairline)] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pt-[env(safe-area-inset-top,0px)] transition-colors duration-200 sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))] lg:px-8',
        scrolled ? 'bg-[var(--color-surface-header)] backdrop-blur-xl' : 'bg-[var(--color-background)]',
      )}
    >
      <div className="mx-auto flex h-15 max-w-[var(--content-max)] items-center gap-2.5">
        <div className="min-w-0 flex-1 lg:hidden">
          <Link to="/" aria-label="Dasharr Home" className="inline-flex">
            <DasharrWordmark compact />
          </Link>
        </div>

        <div className="hidden min-w-0 flex-1 items-baseline gap-3 lg:flex">
          <span className="font-display truncate text-[15px] font-bold tracking-tight text-[var(--color-foreground)]">
            {title}
          </span>
          <span className="truncate text-xs text-[var(--color-muted-foreground)]">{subtitle}</span>
        </div>

        <BandwidthPopover downloadSpeed={downloadSpeed} />

        <button
          type="button"
          onClick={onHealthClick}
          title="Open system health & alerts"
          className={cn(
            'inline-flex min-h-9 max-w-[44%] cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border px-2.5 text-xs font-medium transition-colors sm:max-w-none',
            healthTone === 'warning'
              ? 'border-[var(--color-destructive)]/35 bg-[var(--color-destructive-muted)] text-[var(--color-destructive)] hover:border-[var(--color-destructive)]/60'
              : warningsCount > 0
                ? 'border-[var(--color-warning)]/35 bg-[var(--color-warning-muted)] text-[var(--color-warning)] hover:border-[var(--color-warning)]/60'
                : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] hover:border-[var(--color-border-strong)]',
          )}
        >
          {warningsCount > 0 && healthTone === 'ok' ? (
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                healthTone === 'ok'
                  ? 'bg-[var(--color-success)]'
                  : 'bg-[var(--color-destructive)] beacon-pulse',
              )}
              aria-hidden="true"
            />
          )}
          <span className="truncate">
            {hasAlerts && warningsCount > 0 && healthTone === 'ok'
              ? `${warningsCount} ${warningsCount === 1 ? 'alert' : 'alerts'}`
              : healthLabel}
          </span>
          {warningsCount > 0 && healthTone === 'warning' ? (
            <span className="tabular rounded-[var(--radius-sm)] bg-[var(--color-destructive)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
              +{warningsCount}
            </span>
          ) : null}
        </button>

        <IconButton
          label="Open command palette"
          size="sm"
          onClick={onCommand}
          className="border border-[var(--color-border)] bg-[var(--color-card)] lg:hidden"
        >
          <Search className="size-4" aria-hidden="true" />
        </IconButton>

        <Button size="sm" variant="primary" onClick={onAddMedia} className="hidden sm:inline-flex">
          <Plus className="size-4" aria-hidden="true" />
          <span>Add media</span>
        </Button>

        <IconButton
          label="Add media"
          tone="primary"
          size="sm"
          onClick={onAddMedia}
          className="border border-[var(--color-primary)]/30 bg-[var(--color-primary-muted)] sm:hidden"
        >
          <Plus className="size-4.5" aria-hidden="true" />
        </IconButton>

        <Link
          to="/settings"
          aria-label="Settings"
          className="inline-flex size-[var(--tap)] items-center justify-center rounded-[var(--radius-md)] text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)] lg:hidden"
        >
          <Settings className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}
