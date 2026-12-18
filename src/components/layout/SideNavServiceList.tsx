import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, ChevronRight, Server } from 'lucide-react'

import { useStackHealth } from '@/hooks/useStackHealth'
import { cn } from '@/lib/cn'
import { serviceAccent } from '@/lib/serviceColors'

interface SideNavServiceListProps {
  collapsed: boolean
}

export function SideNavServiceList({ collapsed }: SideNavServiceListProps) {
  const location = useLocation()
  const { services, health } = useStackHealth()
  const [open, setOpen] = useState(true)

  if (services.length === 0) return null

  return (
    <div className="space-y-1">
      {!collapsed ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-center justify-between px-2.5 pb-1 text-xs font-medium text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)]"
          aria-expanded={open}
        >
          <span>Services ({services.length})</span>
          {open ? (
            <ChevronDown className="size-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="size-3.5" aria-hidden="true" />
          )}
        </button>
      ) : (
        <div className="mx-3 my-1.5 border-t border-[var(--color-hairline)]" />
      )}

      {collapsed || open ? (
        <div className="space-y-0.5">
          {services.map((service) => {
            const to = `/service/${service.id}`
            const active = location.pathname === to
            const state = health[service.id]
            const statusDot =
              !state || state.status === 'idle' || state.status === 'loading'
                ? 'bg-[var(--color-muted-foreground)]/50'
                : state.status === 'success'
                  ? 'bg-[var(--color-success)]'
                  : 'bg-[var(--color-destructive)]'

            return (
              <NavLink
                key={service.id}
                to={to}
                title={collapsed ? service.name || service.type : undefined}
                className={cn(
                  'relative flex min-h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium transition-colors',
                  collapsed && 'justify-center px-0',
                  active
                    ? 'bg-[var(--color-hover)] text-[var(--color-foreground)]'
                    : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
                )}
              >
                {active ? (
                  <span
                    className="absolute bottom-1.5 left-0 top-1.5 w-[2.5px] rounded-r bg-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                ) : null}

                {collapsed ? (
                  <span className="relative inline-flex items-center justify-center">
                    <Server
                      className="size-4"
                      style={{ color: serviceAccent(service.type) }}
                      aria-hidden="true"
                    />
                    <span
                      className={cn(
                        'absolute -right-1 -top-1 size-2 rounded-full ring-2 ring-[var(--color-card)]',
                        statusDot,
                      )}
                    />
                  </span>
                ) : (
                  <>
                    <span className={cn('size-2 shrink-0 rounded-full', statusDot)} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{service.name || service.type}</span>
                    <span
                      className="h-2.5 w-1 shrink-0 rounded-full opacity-80"
                      style={{ background: serviceAccent(service.type) }}
                      aria-hidden="true"
                    />
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
