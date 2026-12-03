import { cn } from '@/lib/cn'

interface AddSeasonPickerProps {
  seasons: number[]
  value: number[] | 'all' | undefined
  onChange: (next: number[] | 'all') => void
}

export function AddSeasonPicker({ seasons, value, onChange }: AddSeasonPickerProps) {
  if (seasons.length === 0) return null
  const allSeasons = value === 'all'
  const selected = Array.isArray(value) ? value : []

  function toggleSeason(num: number) {
    const current = value === 'all' ? seasons : selected
    const next = current.includes(num)
      ? current.filter((n) => n !== num)
      : [...current, num].sort((a, b) => a - b)
    if (next.length === 0) return
    onChange(next.length === seasons.length ? 'all' : next)
  }

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold tracking-tight text-[var(--color-muted-foreground)]">
        Seasons
      </span>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => onChange('all')}
          className={cn(
            'min-h-10 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-[var(--duration-fast)] active:scale-95',
            allSeasons
              ? 'border-[var(--color-secondary)]/45 bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]'
              : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)]',
          )}
        >
          All ({seasons.length})
        </button>
        {seasons.map((num) => {
          const picked = allSeasons || selected.includes(num)
          return (
            <button
              key={num}
              type="button"
              onClick={() => toggleSeason(num)}
              className={cn(
                'tabular min-h-10 min-w-11 cursor-pointer rounded-full border px-3 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-[var(--duration-fast)] active:scale-95',
                picked
                  ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                  : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)]',
              )}
            >
              S{num}
            </button>
          )
        })}
      </div>
    </div>
  )
}
