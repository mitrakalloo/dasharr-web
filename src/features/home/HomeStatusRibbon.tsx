import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import { FreshnessLabel } from '@/components/ui/FreshnessLabel'

interface RibbonItem {
  label: string
  value: string
  to: string
  accent: string
}

interface HomeStatusRibbonProps {
  items: RibbonItem[]
  updatedAt?: number
}

export function HomeStatusRibbon({ items, updatedAt }: HomeStatusRibbonProps) {
  return (
    <div className="space-y-2">
      <FreshnessLabel updatedAt={updatedAt} />
      <div className="panel grid grid-cols-2 divide-y divide-[var(--color-hairline)] overflow-hidden rounded-[var(--radius-xl)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {items.map((item, idx) => (
          <Link
            key={item.label}
            to={item.to}
            className={`group relative flex min-h-[82px] flex-col justify-between px-4 py-3.5 transition-colors hover:bg-[var(--color-hover)] ${
              idx % 2 === 1 ? 'border-l border-[var(--color-hairline)] sm:border-l-0' : ''
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80 transition-opacity group-hover:opacity-100"
              style={{ backgroundColor: item.accent }}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--color-muted-foreground)]">
                {item.label}
              </span>
              <ArrowUpRight
                className="size-3.5 text-[var(--color-muted-foreground)]/60 transition-colors group-hover:text-[var(--color-foreground)]"
                aria-hidden="true"
              />
            </div>
            <span
              className="font-display tabular mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]"
              style={{ color: item.accent }}
            >
              {item.value}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
