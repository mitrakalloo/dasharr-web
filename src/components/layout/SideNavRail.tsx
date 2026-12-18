import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGroup, motion } from 'motion/react'
import { Search } from 'lucide-react'

import { DasharrMark, DasharrWordmark } from '@/components/brand/DasharrMark'
import {
  LIBRARY_NAV,
  RAIL_COLLAPSED_KEY,
  WORKSPACE_NAV,
  type PrimaryNavItem,
} from '@/components/layout/nav.constants'
import { SideNavFooter } from '@/components/layout/SideNavFooter'
import { SideNavServiceList } from '@/components/layout/SideNavServiceList'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

interface SideNavRailProps {
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
  onShortcutsClick?: () => void
  onCommand?: () => void
  queueBadge?: number
  requestsBadge?: number
}

export function SideNavRail({
  collapsed,
  onCollapsedChange,
  onShortcutsClick,
  onCommand,
  queueBadge = 0,
  requestsBadge = 0,
}: SideNavRailProps) {
  const location = useLocation()
  const { hasAny } = useConfiguredStack()

  function toggleCollapsed() {
    const next = !collapsed
    onCollapsedChange(next)
    try {
      localStorage.setItem(RAIL_COLLAPSED_KEY, next ? '1' : '0')
    } catch {
      // ignore storage failure
    }
  }

  function isVisible(item: PrimaryNavItem) {
    if (!item.requiresService || item.requiresService.length === 0) return true
    return hasAny(...item.requiresService)
  }

  const workspaceItems = WORKSPACE_NAV.filter(isVisible)
  const libraryItems = LIBRARY_NAV.filter(isVisible)

  function renderNavItem({ to, label, icon: Icon, end, shortcut }: PrimaryNavItem) {
    const active = end
      ? location.pathname === to
      : location.pathname === to || location.pathname.startsWith(`${to}/`)
    const badge =
      label === 'Activity' || label === 'Queue'
        ? queueBadge
        : label === 'Requests'
          ? requestsBadge
          : 0

    return (
      <NavLink
        key={to}
        to={to}
        end={end}
        title={collapsed ? label : undefined}
        className={cn(
          'relative flex min-h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13.5px] font-medium transition-colors',
          collapsed && 'justify-center px-0',
          active
            ? 'bg-[var(--color-hover)] text-[var(--color-foreground)]'
            : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
        )}
      >
        {active ? (
          <motion.span
            layoutId="side-nav-tick"
            className="absolute bottom-1.5 left-0 top-1.5 w-[2.5px] rounded-r bg-[var(--color-primary)]"
            transition={spring}
          />
        ) : null}
        <span className="relative flex items-center justify-center">
          <Icon
            className={cn(
              'size-[17px]',
              active ? 'text-[var(--color-primary)] stroke-[2.2]' : 'stroke-[1.85]',
            )}
            aria-hidden="true"
          />
          {collapsed && badge > 0 ? (
            <span className="absolute -right-2 -top-1.5 min-w-4 rounded-full bg-[var(--color-destructive)] px-1 text-center text-[9px] font-bold leading-4 text-white">
              {badge > 9 ? '9+' : badge}
            </span>
          ) : null}
        </span>
        {!collapsed ? (
          <>
            <span className="relative flex-1 truncate">{label}</span>
            {badge > 0 ? (
              <span className="relative tabular rounded-[var(--radius-sm)] bg-[var(--color-destructive)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                {badge > 99 ? '99+' : badge}
              </span>
            ) : shortcut ? (
              <kbd className="relative rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-kbd-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-muted-foreground)]">
                {shortcut}
              </kbd>
            ) : null}
          </>
        ) : null}
      </NavLink>
    )
  }

  return (
    <aside
      className={cn(
        'hidden h-dvh shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)] transition-[width] duration-250 ease-[var(--ease-out-expo)] lg:flex',
        collapsed ? 'w-[var(--rail-compact)]' : 'w-[var(--rail-expanded)]',
      )}
    >
      <div
        className={cn(
          'flex h-15 shrink-0 items-center border-b border-[var(--color-hairline)] px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <NavLink to="/" aria-label="Dasharr Home" className="flex items-center">
          {collapsed ? <DasharrMark /> : <DasharrWordmark />}
        </NavLink>
      </div>

      {onCommand ? (
        <div className="px-2.5 pt-3">
          <button
            type="button"
            onClick={onCommand}
            aria-label="Open command palette"
            title={collapsed ? 'Quick jump (⌘K)' : undefined}
            className={cn(
              'flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 text-xs font-medium text-[var(--color-muted-foreground)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]',
              collapsed && 'justify-center px-0',
            )}
          >
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <>
                <span className="flex-1 text-left">Quick jump</span>
                <kbd className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-kbd-bg)] px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </>
            ) : null}
          </button>
        </div>
      ) : null}

      <LayoutGroup id="side-nav">
        <nav
          aria-label="Primary"
          className="custom-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-2.5 py-4"
        >
          <div className="space-y-0.5">
            {!collapsed ? (
              <p className="px-2.5 pb-1 text-xs font-medium text-[var(--color-muted-foreground)]">
                Workspace
              </p>
            ) : null}
            {workspaceItems.map(renderNavItem)}
          </div>

          <div className="space-y-0.5">
            {!collapsed ? (
              <p className="px-2.5 pb-1 text-xs font-medium text-[var(--color-muted-foreground)]">
                Library & ops
              </p>
            ) : (
              <div className="mx-3 my-1.5 border-t border-[var(--color-hairline)]" />
            )}
            {libraryItems.map(renderNavItem)}
          </div>

          <SideNavServiceList collapsed={collapsed} />
        </nav>
      </LayoutGroup>

      <SideNavFooter
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        onShortcutsClick={onShortcutsClick}
      />
    </aside>
  )
}
