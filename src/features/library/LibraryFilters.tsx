import { Search } from 'lucide-react'

import { Input } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Select } from '@/components/ui/Select'
import type {
  LibrarySortKey,
  LibraryStatusFilter,
} from '@/features/library/useLibraryPage'

interface LibraryFiltersProps {
  query: string
  sort: LibrarySortKey
  statusFilter: LibraryStatusFilter
  serviceFilter: string
  serviceOptions: Array<{ value: string; label: string; count: number }>
  onUpdate: (key: string, value: string, defaultValue?: string) => void
}

export function LibraryFilters({
  query,
  sort,
  statusFilter,
  serviceFilter,
  serviceOptions,
  onUpdate,
}: LibraryFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
        <Input
          type="search"
          enterKeyHint="search"
          leadingIcon={<Search className="size-4" />}
          value={query}
          onChange={(event) => onUpdate('q', event.target.value)}
          onClear={() => onUpdate('q', '')}
          placeholder="Filter Radarr & Sonarr library…"
          aria-label="Filter library"
          wrapperClassName="md:col-span-6"
        />
        <Select
          aria-label="Sort library"
          value={sort}
          onChange={(event) => onUpdate('sort', event.target.value, 'title')}
          wrapperClassName="md:col-span-3"
          options={[
            { value: 'title', label: 'Sort: Title (A–Z)' },
            { value: 'added', label: 'Sort: Recently added' },
            { value: 'size', label: 'Sort: Largest on disk' },
            { value: 'year', label: 'Sort: Release year' },
            { value: 'rating', label: 'Sort: Highest rated' },
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => onUpdate('status', event.target.value, 'all')}
          wrapperClassName="md:col-span-3"
          options={[
            { value: 'all', label: 'Status: All titles' },
            { value: 'monitored', label: 'Status: Monitored' },
            { value: 'missing', label: 'Status: Missing files' },
          ]}
        />
      </div>

      {serviceOptions.length > 2 ? (
        <SegmentedControl
          ariaLabel="Filter by service"
          variant="pills"
          value={serviceFilter}
          onChange={(next) => onUpdate('service', next, 'all')}
          options={serviceOptions}
        />
      ) : null}
    </div>
  )
}
