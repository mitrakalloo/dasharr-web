import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGroup, motion } from 'motion/react'

import { MOBILE_TABS } from '@/components/layout/nav.constants'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/cn'

interface BottomTabBarProps {
  queueBadge?: number
  requestsBadge?: number
}

/** Docked full-width bottom navigation bar in normal document flow for iOS Safari stability. */
export function BottomTabBar({ queueBadge, requestsBadge }: BottomTabBarProps) {
  const location = useLocation()

  return (
    <nav
      aria-label="Primary"
      className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-card)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
    >
      <LayoutGroup id="bottom-tabs">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => {
            const active = end
              ? location.pathname === to
              : to === '/services'
                ? location.pathname === '/services' ||
                  location.pathname === '/more' ||
                  location.pathname.startsWith('/service/') ||
                  location.pathname.startsWith('/settings')
                : location.pathname === to || location.pathname.startsWith(`${to}/`)
            const badge =
              label === 'Activity'
                ? queueBadge
                : label === 'Search'
                  ? requestsBadge
                  : undefined

            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={cn(
                  'relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors',
                  active
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="tab-indicator"
                    className="absolute inset-x-3 top-0 h-[2px] bg-[var(--color-primary)]"
                    transition={spring}
                  />
                ) : null}
                <span className="relative">
                  <Icon
                    className={cn('size-[19px]', active ? 'stroke-[2.25]' : 'stroke-[1.85]')}
                    aria-hidden="true"
                  />
                  {badge && badge > 0 ? (
                    <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-[var(--color-destructive)] px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-[var(--color-card)]">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  ) : null}
                </span>
                <span className="leading-none">{label}</span>
              </NavLink>
            )
          })}
        </div>
      </LayoutGroup>
    </nav>
  )
}
