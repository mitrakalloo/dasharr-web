import { NavLink, useLocation } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight, Keyboard, Moon, Settings, Sun } from 'lucide-react'

import { cn } from '@/lib/cn'
import { usePrefsStore } from '@/stores/prefsStore'

interface SideNavFooterProps {
  collapsed: boolean
  onToggleCollapsed: () => void
  onShortcutsClick?: () => void
}

export function SideNavFooter({
  collapsed,
  onToggleCollapsed,
  onShortcutsClick,
}: SideNavFooterProps) {
  const location = useLocation()
  const themePreference = usePrefsStore((state) => state.experience.themePreference)
  const setExperience = usePrefsStore((state) => state.setExperience)

  const isLight =
    themePreference === 'light' ||
    (themePreference === 'system' &&
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'light')

  const settingsActive = location.pathname.startsWith('/settings')

  function toggleTheme() {
    setExperience({ themePreference: isLight ? 'dark' : 'light' })
  }

  return (
    <div className="space-y-0.5 border-t border-[var(--color-hairline)] p-2.5">
      <NavLink
        to="/settings"
        title={collapsed ? 'Settings' : undefined}
        className={cn(
          'relative flex min-h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium transition-colors',
          collapsed && 'justify-center px-0',
          settingsActive
            ? 'bg-[var(--color-hover)] text-[var(--color-foreground)]'
            : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
        )}
      >
        {settingsActive ? (
          <span
            className="absolute bottom-1.5 left-0 top-1.5 w-[2.5px] rounded-r bg-[var(--color-primary)]"
            aria-hidden="true"
          />
        ) : null}
        <Settings className="size-[17px]" aria-hidden="true" />
        {!collapsed ? <span>Settings</span> : null}
      </NavLink>

      {onShortcutsClick ? (
        <button
          type="button"
          onClick={onShortcutsClick}
          title={collapsed ? 'Keyboard shortcuts (?)' : undefined}
          className={cn(
            'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
            collapsed && 'justify-center px-0',
          )}
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="size-[17px]" aria-hidden="true" />
          {!collapsed ? (
            <>
              <span className="flex-1 text-left">Shortcuts</span>
              <kbd className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-kbd-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-muted-foreground)]">
                ?
              </kbd>
            </>
          ) : null}
        </button>
      ) : null}

      <button
        type="button"
        onClick={toggleTheme}
        title={collapsed ? (isLight ? 'Switch to dark mode' : 'Switch to light mode') : undefined}
        className={cn(
          'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
          collapsed && 'justify-center px-0',
        )}
        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      >
        {isLight ? (
          <Moon className="size-[17px]" aria-hidden="true" />
        ) : (
          <Sun className="size-[17px]" aria-hidden="true" />
        )}
        {!collapsed ? <span>{isLight ? 'Dark theme' : 'Light theme'}</span> : null}
      </button>

      <button
        type="button"
        onClick={onToggleCollapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={cn(
          'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)]',
          collapsed && 'justify-center px-0',
        )}
        aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
      >
        {collapsed ? (
          <ChevronsRight className="size-[17px]" aria-hidden="true" />
        ) : (
          <ChevronsLeft className="size-[17px]" aria-hidden="true" />
        )}
        {!collapsed ? <span>Collapse</span> : null}
      </button>
    </div>
  )
}
