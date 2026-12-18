import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

export function HomeQuickSearch() {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => navigate('/search')}
      className="panel group flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-4 text-left transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-card-elevated)]"
    >
      <Search
        className="size-4 shrink-0 text-[var(--color-muted-foreground)] transition-colors group-hover:text-[var(--color-primary)]"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 truncate text-sm text-[var(--color-placeholder)]">
        Search your library, discover shelves, or request a title…
      </span>
      <kbd className="hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-kbd-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted-foreground)] sm:inline">
        /search
      </kbd>
    </button>
  )
}
