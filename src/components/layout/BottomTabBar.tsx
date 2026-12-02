import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGroup, motion } from 'motion/react'

import { MOBILE_TABS } from '@/components/layout/nav.constants'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/cn'

interface BottomTabBarProps {
  queueBadge?: number
  requestsBadge?: number
}

/** Floating glass dock in normal document flow (not fixed) for iOS Safari stability. */
export function BottomTabBar({ queueBadge, requestsBadge }: BottomTabBarProps) {
  const location = useLocation()

  return (
    <nav
      aria-label="Primary"
      className="shrink-0 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[max(10px,env(safe-area-inset-bottom,0px))] pt-1.5 lg:hidden"
    >
      <div
        className="glass mx-auto max-w-md overflow-hidden"
        style={{ borderRadius: 'var(--radius-dock)' }}
      >
        <LayoutGroup id="bottom-tabs">
          <div className="grid grid-cols-5 gap-0.5 px-1.5 py-1.5">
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
                    'relative flex min-h-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[10px] font-medium tracking-wide transition-[transform,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] active:scale-[0.95]',
                    active
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]',
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0.5 rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary-muted)]"
                      transition={spring}
                    />
                  ) : null}
                  <span className="relative">
                    <Icon
                      className={cn('size-5', active ? 'stroke-[2.25]' : 'stroke-[1.9]')}
                      aria-hidden
                    />
                    {badge && badge > 0 ? (
                      <span className="absolute -right-2.5 -top-1.5 min-w-3.5 rounded-full bg-[var(--color-destructive)] px-1 text-center text-[9px] font-bold leading-[14px] text-white shadow-[0_0_0_2px_var(--color-card)]">
                        {badge > 9 ? '9+' : badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="relative">{label}</span>
                </NavLink>
              )
            })}
          </div>
        </LayoutGroup>
      </div>
    </nav>
  )
}
