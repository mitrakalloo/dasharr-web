import { SegmentedControl } from '@/components/ui/SegmentedControl'
import type { QueueFilter } from '@/features/queue/useQueuePage'

const FILTER_LABELS: Record<QueueFilter, string> = {
  active: 'Active',
  downloading: 'Downloads',
  seeding: 'Seeding',
  paused: 'Paused',
  queued: 'Queued',
  requests: 'Requests',
  watching: 'Streams',
  all: 'All',
}

interface QueueFilterBarProps {
  filters: readonly QueueFilter[]
  value: QueueFilter
  counts?: Partial<Record<QueueFilter, number>>
  onChange: (value: QueueFilter) => void
}

export function QueueFilterBar({ filters, value, counts, onChange }: QueueFilterBarProps) {
  return (
    <SegmentedControl
      ariaLabel="Queue filters"
      value={value}
      onChange={onChange}
      bleedMobile
      options={filters.map((filter) => ({
        value: filter,
        label: FILTER_LABELS[filter],
        count: counts?.[filter],
      }))}
    />
  )
}
