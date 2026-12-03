import { Search } from 'lucide-react'

import { Input } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import type { SearchScope } from '@/features/search/useSearchPage'
import type { SearchServiceFilter } from '@/hooks/useMediaSearch'
import { cn } from '@/lib/cn'

interface SearchControlsProps {
  query: string
  onQueryChange: (next: string) => void
  scope: SearchScope
  onScopeChange: (next: SearchScope) => void
  availableScopes: SearchScope[]
  serviceFilter: SearchServiceFilter
  onServiceFilterChange: (next: SearchServiceFilter) => void
  serviceChips: Array<{ id: SearchServiceFilter; label: string }>
}

export function SearchControls({
  query,
  onQueryChange,
  scope,
  onScopeChange,
  availableScopes,
  serviceFilter,
  onServiceFilterChange,
  serviceChips,
}: SearchControlsProps) {
  return (
    <div className="space-y-3">
      <Input
        type="search"
        enterKeyHint="search"
        leadingIcon={<Search className="size-4" />}
        placeholder="Search movies & series on Seerr, Radarr, Sonarr…"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onClear={() => onQueryChange('')}
      />
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          ariaLabel="Media type scope"
          value={scope}
          onChange={onScopeChange}
          size="sm"
          bleedMobile
          options={availableScopes.map((value) => ({ value, label: value }))}
        />
        {serviceChips.length > 1 ? (
          <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto overscroll-x-contain px-4 sm:mx-0 sm:px-0">
            {serviceChips.map((chip) => {
              const active = serviceFilter === chip.id
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onServiceFilterChange(chip.id)}
                  className={cn(
                    'min-h-8 shrink-0 cursor-pointer rounded-full border px-3 text-xs font-medium transition-[transform,color,border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] active:scale-95',
                    active
                      ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]',
                  )}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}
