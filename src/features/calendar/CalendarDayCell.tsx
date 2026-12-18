import type { CalendarDay } from '@/features/calendar/calendar.helpers'
import { serviceAccent } from '@/lib/serviceColors'
import { cn } from '@/lib/cn'

interface CalendarDayCellProps {
  day: CalendarDay
  selected: boolean
  onSelect: (dateKey: string) => void
}

export function CalendarDayCell({ day, selected, onSelect }: CalendarDayCellProps) {
  const kinds = Array.from(new Set(day.events.map((event) => event.service))).slice(0, 3)
  const hasEvents = day.events.length > 0

  return (
    <button
      type="button"
      onClick={() => onSelect(day.dateKey)}
      aria-label={`${day.dateKey}${hasEvents ? `, ${day.events.length} releases` : ''}`}
      aria-pressed={selected}
      className={cn(
        'flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] border border-transparent transition-colors hover:bg-[var(--color-hover)]',
        selected && 'border-[var(--color-primary)]/45 bg-[var(--color-primary-muted)]',
      )}
    >
      <span
        className={cn(
          'tabular flex size-8 items-center justify-center rounded-[var(--radius-md)] text-sm font-medium transition-colors',
          selected && 'bg-[var(--color-primary)] font-bold text-[var(--color-on-primary)]',
          !selected &&
            day.isToday &&
            'border border-[var(--color-primary)]/50 bg-[var(--color-primary-muted)] font-semibold text-[var(--color-primary)]',
          !selected &&
            !day.isToday &&
            day.inMonth &&
            hasEvents &&
            'font-semibold text-[var(--color-foreground)]',
          !selected &&
            !day.isToday &&
            day.inMonth &&
            !hasEvents &&
            'text-[var(--color-muted-foreground)]',
          !day.inMonth && 'text-[var(--color-muted-foreground)]/40',
        )}
      >
        {day.dayNumber}
      </span>
      <span className="flex h-1.5 items-center gap-0.5">
        {kinds.map((kind) => (
          <span
            key={`${day.dateKey}-${kind}`}
            className="size-1.5 rounded-full"
            style={{ backgroundColor: serviceAccent(kind), opacity: day.inMonth ? 1 : 0.4 }}
          />
        ))}
      </span>
    </button>
  )
}
